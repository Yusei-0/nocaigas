import { Injectable, inject, signal } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { LocalStoreService } from './local-store.service';
import { ApprovedReport, DraftReport, NumberSummary, PendingModerationReport, RiskLevel } from './models';
import { PhoneNormalizerService } from './phone-normalizer.service';
import { reportTypeLabel } from './report-types';

const SEED_REPORTS: ApprovedReport[] = [
  {
    id: 'seed-1',
    phoneNormalized: '+5351234567',
    reportType: 'fake_sale',
    reportTypeLabel: 'Venta falsa',
    moderatedDescription: 'Solicitaron una transferencia por una supuesta venta y luego dejaron de responder.',
    usefulVotesCount: 18,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    hasEvidence: true,
  },
  {
    id: 'seed-2',
    phoneNormalized: '+5351234567',
    reportType: 'fake_sale',
    reportTypeLabel: 'Venta falsa',
    moderatedDescription: 'El patrón coincide con otros reportes: presión para pagar rápido y cambio de condiciones.',
    usefulVotesCount: 9,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
    hasEvidence: false,
  },
  {
    id: 'seed-3',
    phoneNormalized: '+5357654321',
    reportType: 'fake_rental',
    reportTypeLabel: 'Alquiler falso',
    moderatedDescription: 'Pidieron adelanto para reservar un alquiler sin permitir verificación suficiente.',
    usefulVotesCount: 7,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 30).toISOString(),
    hasEvidence: true,
  },
  {
    id: 'seed-4',
    phoneNormalized: '+5359876543',
    reportType: 'whatsapp_scam',
    reportTypeLabel: 'Estafa por WhatsApp',
    moderatedDescription: 'Enviaron un enlace sospechoso con promesa de premio y solicitud de datos personales.',
    usefulVotesCount: 4,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
    hasEvidence: false,
  },
];

@Injectable({ providedIn: 'root' })
export class ScamDataService {
  private readonly supabase = inject(SupabaseService);
  private readonly localStore = inject(LocalStoreService);
  private readonly phoneNormalizer = inject(PhoneNormalizerService);
  readonly approvedReports = signal<ApprovedReport[]>(this.hydrateReports());
  readonly lastResult = signal<NumberSummary | null>(null);

  async searchNumber(value: string): Promise<NumberSummary> {
    const normalized = this.phoneNormalizer.normalize(value);
    if (!normalized.isValid) {
      throw new Error(normalized.reason);
    }

    await this.withTimeout(this.supabase.ensureAnonymousSession(), 1400).catch(() => null);

    const remote = await this.withTimeout(this.searchRemote(normalized.normalized), 1600).catch(() => null);
    const summary = remote ?? this.buildLocalSummary(normalized.normalized);
    this.localStore.addRecent(normalized.normalized);
    this.lastResult.set(summary);
    return summary;
  }

  async createReport(draft: DraftReport): Promise<PendingModerationReport> {
    await this.withTimeout(this.supabase.ensureAnonymousSession(), 1400).catch(() => null);
    const remote = await this.withTimeout(this.createRemoteReport(draft), 2200).catch(() => null);
    return remote ?? this.localStore.addPendingReport(draft);
  }

  async voteUseful(report: ApprovedReport): Promise<ApprovedReport> {
    if (this.localStore.hasVoted(report.id)) {
      return report;
    }

    await this.withTimeout(this.supabase.ensureAnonymousSession(), 1400).catch(() => null);
    await this.withTimeout(this.supabase.client.functions.invoke('vote-useful', { body: { report_id: report.id } }), 1600).catch(() => null);
    this.localStore.rememberVote(report.id);

    const updated = { ...report, voted: true, usefulVotesCount: report.usefulVotesCount + 1 };
    this.approvedReports.set(this.approvedReports().map((item) => item.id === report.id ? updated : item));
    this.persistReports();
    return updated;
  }

  async shareAlert(summary: NumberSummary): Promise<void> {
    const text = [
      'Alerta comunitaria - No Caigas',
      '',
      summary.approvedReportsCount > 0
        ? `El número ${summary.phone} tiene ${summary.approvedReportsCount} reporte(s) comunitarios por posible ${summary.mainReportTypeLabel?.toLowerCase() ?? 'actividad sospechosa'}.`
        : `No encontramos reportes sobre ${summary.phone}, pero eso no garantiza que sea seguro.`,
      'Revisa antes de confiar o transferir.',
      'No caigas. Revisa primero.',
    ].join('\n');

    const nav = navigator as Navigator & {
      share?: (data: ShareData) => Promise<void>;
      clipboard?: Clipboard;
    };

    if (nav.share) {
      await nav.share({ title: 'No Caigas', text }).catch(() => undefined);
      return;
    }

    try {
      await nav.clipboard?.writeText(text);
    } catch {
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
    }
  }

  approveLocalReport(report: PendingModerationReport, moderatedDescription: string): void {
    const approved = this.localStore.approveReport(report.id, moderatedDescription);
    if (!approved) {
      return;
    }

    this.approvedReports.set([approved, ...this.approvedReports()]);
    this.persistReports();
  }

  updatePendingStatus(id: string, status: PendingModerationReport['status']): void {
    this.localStore.updatePendingStatus(id, status);
  }

  private async searchRemote(phone: string): Promise<NumberSummary | null> {
    const { data, error } = await this.supabase.client.functions.invoke('search-number', { body: { phone } });
    if (error || !data) {
      return null;
    }

    const reports = (data.reports ?? []).map((item: Record<string, unknown>) => ({
      id: String(item['id'] ?? item['report_id']),
      phoneNormalized: phone,
      reportType: String(item['report_type'] ?? ''),
      reportTypeLabel: reportTypeLabel(String(item['report_type'] ?? '')),
      moderatedDescription: String(item['moderated_description'] ?? ''),
      usefulVotesCount: Number(item['useful_votes_count'] ?? 0),
      createdAt: String(item['created_at'] ?? new Date().toISOString()),
      hasEvidence: Boolean(item['has_evidence']),
    }));

    return {
      exists: Boolean(data.exists),
      phone,
      riskLevel: (data.riskLevel ?? data.risk_level ?? 'none') as RiskLevel,
      approvedReportsCount: Number(data.approvedReportsCount ?? data.approved_reports_count ?? reports.length),
      mainReportType: data.mainReportType ?? data.main_report_type,
      mainReportTypeLabel: reportTypeLabel(data.mainReportType ?? data.main_report_type),
      lastReportAt: data.lastReportAt ?? data.last_report_at,
      reportTypes: Array.isArray(data.reportTypes) ? data.reportTypes : [],
      reports,
      source: 'remote',
    };
  }

  private async createRemoteReport(draft: DraftReport): Promise<PendingModerationReport | null> {
    const { evidenceFile: _file, ...payload } = draft;
    const { data, error } = await this.supabase.client.functions.invoke('create-report', { body: payload });
    if (error || !data?.id) {
      return null;
    }

    const normalized = this.phoneNormalizer.normalize(draft.phone);
    const evidencePath = draft.evidenceFile ? await this.uploadEvidence(String(data.id), draft.evidenceFile).catch(() => null) : null;

    return {
      id: String(data.id),
      phone: draft.phone,
      phoneNormalized: normalized.normalized,
      reportType: draft.reportType,
      description: draft.description,
      evidenceName: draft.evidenceName,
      status: 'pending',
      createdAt: new Date().toISOString(),
      hasEvidence: Boolean(evidencePath),
      moderatedDescription: draft.description,
    };
  }

  private async uploadEvidence(reportId: string, file: File): Promise<string | null> {
    const session = await this.supabase.client.auth.getSession();
    const userId = session.data.session?.user.id;
    if (!userId) {
      return null;
    }

    const extension = file.name.split('.').pop()?.toLowerCase() || 'webp';
    const path = `${userId}/reports/${reportId}/evidence.${extension}`;
    const { error } = await this.supabase.client.storage
      .from('report-evidence')
      .upload(path, file, {
        cacheControl: '3600',
        contentType: file.type,
        upsert: true,
      });

    if (error) {
      return null;
    }

    await this.supabase.client.functions.invoke('attach-evidence', {
      body: {
        report_id: reportId,
        evidence_path: path,
        evidence_name: file.name,
      },
    }).catch(() => null);

    return path;
  }

  private buildLocalSummary(phone: string): NumberSummary {
    const reports = this.approvedReports()
      .filter((report) => report.phoneNormalized === phone)
      .map((report) => ({ ...report, voted: this.localStore.hasVoted(report.id) }));
    const mainReportType = this.mostFrequent(reports.map((report) => report.reportType));
    const riskLevel = this.riskFromCount(reports.length);

    return {
      exists: reports.length > 0,
      phone,
      riskLevel,
      approvedReportsCount: reports.length,
      mainReportType,
      mainReportTypeLabel: reportTypeLabel(mainReportType),
      lastReportAt: reports[0]?.createdAt,
      reportTypes: Array.from(new Set(reports.map((report) => report.reportTypeLabel))),
      reports,
      source: 'local',
    };
  }

  private riskFromCount(count: number): RiskLevel {
    if (count >= 5) {
      return 'high';
    }

    if (count >= 2) {
      return 'medium';
    }

    if (count === 1) {
      return 'low';
    }

    return 'none';
  }

  private mostFrequent(values: string[]): string | undefined {
    const counts = new Map<string, number>();
    values.forEach((value) => counts.set(value, (counts.get(value) ?? 0) + 1));
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0];
  }

  private hydrateReports(): ApprovedReport[] {
    try {
      const value = localStorage.getItem('nocaigas.approvedReports');
      return value ? JSON.parse(value) as ApprovedReport[] : SEED_REPORTS;
    } catch {
      return SEED_REPORTS;
    }
  }

  private persistReports(): void {
    localStorage.setItem('nocaigas.approvedReports', JSON.stringify(this.approvedReports()));
  }

  private withTimeout<T>(promise: Promise<T>, milliseconds: number): Promise<T> {
    return Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        window.setTimeout(() => reject(new Error('timeout')), milliseconds);
      }),
    ]);
  }
}
