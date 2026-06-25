export type RiskLevel = 'none' | 'low' | 'medium' | 'high';
export type ReportStatus = 'pending' | 'approved' | 'rejected' | 'hidden' | 'needs_review';

export interface ReportType {
  value: string;
  label: string;
  hint: string;
}

export interface ApprovedReport {
  id: string;
  phoneNormalized: string;
  reportType: string;
  reportTypeLabel: string;
  moderatedDescription: string;
  usefulVotesCount: number;
  createdAt: string;
  hasEvidence: boolean;
  voted?: boolean;
}

export interface NumberSummary {
  exists: boolean;
  phone: string;
  riskLevel: RiskLevel;
  approvedReportsCount: number;
  mainReportType?: string;
  mainReportTypeLabel?: string;
  lastReportAt?: string;
  reportTypes: string[];
  reports: ApprovedReport[];
  source: 'remote' | 'local';
}

export interface DraftReport {
  phone: string;
  reportType: string;
  description: string;
  evidenceName?: string;
  evidenceFile?: File;
}

export interface PendingModerationReport extends DraftReport {
  id: string;
  phoneNormalized: string;
  status: ReportStatus;
  createdAt: string;
  hasEvidence: boolean;
  moderatedDescription: string;
}
