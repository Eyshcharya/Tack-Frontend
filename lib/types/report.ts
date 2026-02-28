// Report-related type definitions

export type ReportReason =
  | 'INAPPROPRIATE_CONTENT'
  | 'SPAM'
  | 'HARASSMENT'
  | 'COPYRIGHT'
  | 'OTHER';

export type ReportStatus = 'PENDING' | 'REVIEWING' | 'RESOLVED' | 'DISMISSED';

export interface Report {
  id: string;
  userId: string;
  stitchId: string;
  reason: ReportReason;
  description?: string;
  status: ReportStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateReportPayload {
  stitchId: string;
  reason: ReportReason;
  description?: string;
}

export interface CreateReportResponse {
  message: string;
  report: Report;
}

export const REPORT_REASON_LABELS: Record<ReportReason, string> = {
  INAPPROPRIATE_CONTENT: 'Inappropriate Content',
  SPAM: 'Spam',
  HARASSMENT: 'Harassment or Bullying',
  COPYRIGHT: 'Copyright Violation',
  OTHER: 'Other',
};

export const REPORT_REASON_OPTIONS = Object.entries(REPORT_REASON_LABELS).map(
  ([value, label]) => ({ value: value as ReportReason, label })
);
