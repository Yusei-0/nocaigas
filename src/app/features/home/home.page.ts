import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonModal,
  IonTextarea,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular/standalone';
import { LucideAngularModule } from 'lucide-angular';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { LocalStoreService } from '../../core/local-store.service';
import { ApprovedReport, DraftReport, NumberSummary, PendingModerationReport, RiskLevel } from '../../core/models';
import { PhoneNormalizerService } from '../../core/phone-normalizer.service';
import { REPORT_TYPES, reportTypeLabel } from '../../core/report-types';
import { ScamDataService } from '../../core/scam-data.service';

type WizardStep = 1 | 2 | 3 | 4;

interface MockResult {
  phone: string;
  riskLevel: RiskLevel;
  reportTypeLabel: string;
  reportsCount: number;
  lastReport: string;
  description: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    LucideAngularModule,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonInput,
    IonItem,
    IonLabel,
    IonModal,
    IonTextarea,
    IonTitle,
    IonToolbar,
  ],
  templateUrl: './home.page.html',
  styleUrl: './home.page.scss',
})
export class HomePage {
  private readonly scamData = inject(ScamDataService);
  private readonly localStore = inject(LocalStoreService);
  readonly phoneNormalizer = inject(PhoneNormalizerService);
  private readonly toastController = inject(ToastController);
  readonly reportTypes = REPORT_TYPES;
  readonly query = signal('');
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly reportOpen = signal(false);
  readonly adminOpen = signal(false);
  readonly wizardStep = signal<WizardStep>(1);
  readonly draft = signal<DraftReport>({ phone: '', reportType: '', description: '' });
  readonly moderatedText = signal('');
  readonly selectedPending = signal<PendingModerationReport | null>(null);
  readonly result = this.scamData.lastResult;
  readonly pendingReports = this.localStore.pendingReports;
  readonly recentSearches = this.localStore.recentSearches;
  readonly approvedReports = this.scamData.approvedReports;
  readonly mockResults: MockResult[] = [
    {
      phone: '+53 5 214 0938',
      riskLevel: 'high',
      reportTypeLabel: 'Venta falsa',
      reportsCount: 8,
      lastReport: 'hace 2 horas',
      description: 'Varias personas reportaron pedidos de transferencia para reservar productos.',
    },
    {
      phone: '+53 5 812 4471',
      riskLevel: 'medium',
      reportTypeLabel: 'Venta de pasaje falso',
      reportsCount: 3,
      lastReport: 'ayer',
      description: 'Hay reportes de reservas de viaje con cobros adelantados y datos incompletos.',
    },
    {
      phone: '+53 5 690 1185',
      riskLevel: 'low',
      reportTypeLabel: 'Reporte comunitario',
      reportsCount: 1,
      lastReport: 'hace 3 dias',
      description: 'Una experiencia reportada por la comunidad. Revisa antes de confiar.',
    },
  ];
  readonly canSearch = computed(() => this.phoneNormalizer.normalize(this.query()).isValid && !this.loading());
  readonly canContinueReport = computed(() => {
    const draft = this.draft();
    const step = this.wizardStep();

    if (step === 1) {
      return this.phoneNormalizer.normalize(draft.phone).isValid;
    }

    if (step === 2) {
      return Boolean(draft.reportType);
    }

    if (step === 3) {
      return draft.description.trim().length >= 20 && draft.description.trim().length <= 1000;
    }

    return true;
  });

  async search(value = this.query()): Promise<void> {
    this.error.set(null);
    this.loading.set(true);

    try {
      const summary = await this.scamData.searchNumber(value);
      this.query.set(summary.phone);
      if (summary.riskLevel === 'high') {
        await Haptics.impact({ style: ImpactStyle.Light }).catch(() => undefined);
      }
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'No pudimos revisar este número.');
    } finally {
      this.loading.set(false);
    }
  }

  async pasteFromClipboard(): Promise<void> {
    try {
      const text = await navigator.clipboard.readText();
      const candidate = this.phoneNormalizer.extractCandidate(text);
      if (!candidate) {
        await this.showToast('No encontramos un número cubano válido en el portapapeles.');
        return;
      }

      this.query.set(candidate.normalized);
      await this.search(candidate.normalized);
    } catch {
      await this.showToast('Pega el número manualmente en el campo de búsqueda.');
    }
  }

  openReport(phone = this.query() || this.result()?.phone || ''): void {
    this.draft.set({ phone, reportType: '', description: '' });
    this.wizardStep.set(1);
    this.reportOpen.set(true);
  }

  updateDraft(partial: Partial<DraftReport>): void {
    this.draft.set({ ...this.draft(), ...partial });
  }

  updateEvidence(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    this.updateDraft({
      evidenceName: file?.name,
      evidenceFile: file,
    });
  }

  nextReportStep(): void {
    if (!this.canContinueReport()) {
      return;
    }

    const next = Math.min(4, this.wizardStep() + 1) as WizardStep;
    this.wizardStep.set(next);
  }

  previousReportStep(): void {
    const previous = Math.max(1, this.wizardStep() - 1) as WizardStep;
    this.wizardStep.set(previous);
  }

  async submitReport(): Promise<void> {
    const saved = await this.scamData.createReport(this.draft());
    this.reportOpen.set(false);
    await Haptics.impact({ style: ImpactStyle.Light }).catch(() => undefined);
    await this.showToast(`Reporte ${saved.phoneNormalized} enviado para revisión.`);
  }

  async vote(report: ApprovedReport): Promise<void> {
    await this.scamData.voteUseful(report);
    await this.showToast('Gracias. Marcamos este reporte como útil.');
  }

  async share(summary = this.result()): Promise<void> {
    if (!summary) {
      return;
    }

    await this.scamData.shareAlert(summary);
    await this.showToast('Alerta lista para compartir.');
  }

  selectPending(report: PendingModerationReport): void {
    this.selectedPending.set(report);
    this.moderatedText.set(report.moderatedDescription);
    this.adminOpen.set(true);
  }

  approveSelected(): void {
    const report = this.selectedPending();
    if (!report) {
      return;
    }

    this.scamData.approveLocalReport(report, this.moderatedText());
    this.adminOpen.set(false);
    this.showToast('Reporte aprobado y sumado a la alerta pública.');
  }

  updateSelectedStatus(status: PendingModerationReport['status']): void {
    const report = this.selectedPending();
    if (!report) {
      return;
    }

    this.scamData.updatePendingStatus(report.id, status);
    this.adminOpen.set(false);
    this.showToast('Estado de moderación actualizado.');
  }

  riskLabel(level: RiskLevel): string {
    return {
      none: 'Sin reportes encontrados',
      low: 'Número reportado',
      medium: 'Riesgo medio',
      high: 'Estafa probable',
    }[level];
  }

  riskCopy(summary: NumberSummary): string {
    if (summary.riskLevel === 'none') {
      return 'No encontramos reportes sobre este número. Esto no garantiza que sea seguro.';
    }

    if (summary.riskLevel === 'high') {
      return 'Este número tiene varios reportes o señales asociadas a intentos de estafa.';
    }

    if (summary.riskLevel === 'medium') {
      return 'Hay reportes sobre este número, pero la información todavía es limitada.';
    }

    return 'La comunidad ha reportado experiencias sospechosas con este número.';
  }

  relativeDate(value?: string): string {
    if (!value) {
      return 'Sin fecha';
    }

    const diff = Date.now() - new Date(value).getTime();
    const days = Math.max(0, Math.floor(diff / 86400000));
    if (days === 0) {
      return 'hoy';
    }

    if (days === 1) {
      return 'ayer';
    }

    return `hace ${days} días`;
  }

  typeLabel(value?: string): string {
    return reportTypeLabel(value);
  }

  private async showToast(message: string): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 2200,
      position: 'bottom',
      cssClass: 'nc-toast',
    });
    await toast.present();
  }
}
