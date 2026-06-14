import { Injectable, inject, signal } from '@angular/core';
import { ApprovedReport, DraftReport, PendingModerationReport } from './models';
import { PhoneNormalizerService } from './phone-normalizer.service';
import { reportTypeLabel } from './report-types';

const PENDING_KEY = 'nocaigas.pendingReports';
const RECENT_KEY = 'nocaigas.recentSearches';
const VOTES_KEY = 'nocaigas.votes';

@Injectable({ providedIn: 'root' })
export class LocalStoreService {
  private readonly phoneNormalizer = inject(PhoneNormalizerService);
  readonly recentSearches = signal<string[]>(this.read<string[]>(RECENT_KEY, []));
  readonly pendingReports = signal<PendingModerationReport[]>(this.read<PendingModerationReport[]>(PENDING_KEY, []));
  private readonly votedReportIds = new Set(this.read<string[]>(VOTES_KEY, []));

  addRecent(phone: string): void {
    const normalized = this.phoneNormalizer.normalize(phone);
    if (!normalized.isValid) {
      return;
    }

    const next = [normalized.normalized, ...this.recentSearches().filter((item) => item !== normalized.normalized)].slice(0, 5);
    this.recentSearches.set(next);
    this.write(RECENT_KEY, next);
  }

  addPendingReport(draft: DraftReport): PendingModerationReport {
    const normalized = this.phoneNormalizer.normalize(draft.phone);
    const report: PendingModerationReport = {
      id: crypto.randomUUID(),
      phone: draft.phone,
      phoneNormalized: normalized.normalized,
      reportType: draft.reportType,
      description: draft.description,
      evidenceName: draft.evidenceName,
      status: 'pending',
      createdAt: new Date().toISOString(),
      hasEvidence: Boolean(draft.evidenceName),
      moderatedDescription: draft.description,
    };

    const next = [report, ...this.pendingReports()];
    this.pendingReports.set(next);
    this.write(PENDING_KEY, next);
    return report;
  }

  approveReport(id: string, moderatedDescription: string): ApprovedReport | null {
    const report = this.pendingReports().find((item) => item.id === id);
    if (!report) {
      return null;
    }

    this.pendingReports.set(this.pendingReports().filter((item) => item.id !== id));
    this.write(PENDING_KEY, this.pendingReports());

    return {
      id: report.id,
      phoneNormalized: report.phoneNormalized,
      reportType: report.reportType,
      reportTypeLabel: reportTypeLabel(report.reportType),
      moderatedDescription,
      usefulVotesCount: 0,
      createdAt: new Date().toISOString(),
      hasEvidence: report.hasEvidence,
    };
  }

  updatePendingStatus(id: string, status: PendingModerationReport['status']): void {
    const next = this.pendingReports().map((report) => report.id === id ? { ...report, status } : report);
    this.pendingReports.set(next);
    this.write(PENDING_KEY, next);
  }

  hasVoted(reportId: string): boolean {
    return this.votedReportIds.has(reportId);
  }

  rememberVote(reportId: string): void {
    this.votedReportIds.add(reportId);
    this.write(VOTES_KEY, Array.from(this.votedReportIds));
  }

  private read<T>(key: string, fallback: T): T {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) as T : fallback;
    } catch {
      return fallback;
    }
  }

  private write<T>(key: string, value: T): void {
    localStorage.setItem(key, JSON.stringify(value));
  }
}
