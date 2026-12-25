export type RouteKey =
  | 'overview'
  | 'jobs'
  | 'detail'
  | 'intake'
  | 'profile'
  | 'memory'
  | 'costs'
  | 'settings'
  | 'uikit';

export type JobStatus =
  | 'submitted'
  | 'needs'
  | 'manual'
  | 'auto'
  | 'progress'
  | 'closed';

export type Channel = 'Manual' | 'Auto';
export type JobSource = 'LinkedIn' | 'ok-job-check' | 'Manual';
export type JobDetailTab = 'summary' | 'fit' | 'pdf' | 'jd' | 'form' | 'activity';
export type ApplicationOutcome = 'waiting' | 'screen' | 'interview' | 'rejected';

export interface OutreachContact {
  id: string;
  jobId: string;
  company: string;
  name: string;
  role: string;
  channel: 'linkedin' | 'email';
  status: 'todo' | 'sent' | 'replied';
  note: string;
}

export interface FormQuestion {
  id: string;
  label: string;
  answer: string;
  type: 'text' | 'textarea';
  autoFilled: boolean;
  needsReview: boolean;
  saveAnswer: boolean;
  rememberAsFact: boolean;
}

export interface RubricMetric {
  label: string;
  score: number;
}

export interface GapItem {
  text: string;
  kind: 'fixable' | 'experience gap';
}

export interface TimelineEvent {
  id: string;
  title: string;
  timestamp: string;
  actor: string;
  detail: string;
  tone: 'default' | 'green' | 'red' | 'gray';
  badge?: string;
}

export interface JobRecord {
  id: string;
  company: string;
  title: string;
  location: string;
  source: JobSource;
  status: JobStatus;
  channel?: Channel;
  matchPct: number;
  tailoringScore: number | null;
  date: string; // YYYY-MM-DD for reliable sorting
  dateLabel: string; // e.g. Dec 24
  appliedDateLabel?: string;
  reason?: string;
  needsKind?: 'code' | 'captcha' | 'score' | 'questions';
  attemptLabel?: string;
  curatorNote: string;
  seniorityTags: string[];
  summary: string;
  mustHaves: string[];
  values: string[];
  tailoringAngle: string;
  strengths: string[];
  gaps: string[];
  keywords: string[];
  matchedKeywords: string[];
  missingKeywords: string[];
  entailment: number;
  contentRecall: number;
  rubric: RubricMetric[];
  gapList: GapItem[];
  pdfFilename: string;
  pdfSha: string;
  jdIntro: string;
  jdBullets: string[];
  jdNiceToHave: string;
  questions: FormQuestion[];
  timeline: TimelineEvent[];
  sourceUrl: string;
  checkpointId: string;
  reviewerStatus: {
    factChecker: 'PASS' | 'REVIEW' | 'PENDING';
    finalReviewer: number | null;
    answerChecker: 'PASS' | 'REVIEW' | 'PENDING';
  };
  pdfQaAccepted: boolean;
  outcome?: ApplicationOutcome;
}

export type LeadStatus = 'new' | 'resolved' | 'needs_jd' | 'failed' | 'skipped';

export interface IntakeLead {
  id: string;
  company: string;
  title: string;
  channel: 'LinkedIn' | 'ok-job-check';
  externalId: string;
  status: LeadStatus;
  note: string;
  capturedLabel: string;
  url: string;
}

export type MemoryKind =
  | 'Form answers'
  | 'Tailoring patterns'
  | 'Reviewer gaps'
  | 'Fact pitfalls'
  | 'ATS quirks'
  | 'Qualify precedents';

export type MemoryStatus = 'Active' | 'Stale' | 'Superseded' | 'Forgotten';

export interface MemoryRecord {
  id: string;
  kind: MemoryKind;
  summary: string;
  status: MemoryStatus;
  recalls: number;
  updated: string;
  source: string;
  hash: string;
  provenanceNote: string;
  payload: Record<string, string | number | boolean>;
  baseScore?: number;
}

export type RunStatus = 'RUNNING' | 'SUCCEEDED' | 'FAILED' | 'INTERRUPTED' | 'CANCELLED';

export interface PipelineRun {
  id: string;
  label: string;
  status: RunStatus;
  elapsed: string;
  when: string;
  summary: string;
  logs: string[];
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  job: string;
  transition: string;
  actor: string;
  reason: string;
}

export interface ToastItem {
  id: string;
  title: string;
  subtitle?: string;
  tone: 'success' | 'warning' | 'error' | 'info';
}

export interface BuildGate {
  phase: string;
  title: string;
  subtitle: string;
  status: 'pass' | 'fail' | 'pending';
}

export interface ApplyProfileData {
  fullName: string;
  email: string;
  phone: string;
  workAuth: string;
  requireSponsorship: string;
  eeo: string;
  links: string;
  targetComp: string;
  noticeStart: string;
}

export interface ProfilePreferences {
  headline: string;
  targetRoles: string[];
  locations: string[];
}

export interface AppSettings {
  readOnly: boolean;
  autoApplyEnabled: boolean;
  requireHumanFor: string[];
  pipelineMode: string;
  enabledSources: string;
  discoveryBudget: number;
  discoveryUsed: number;
  activeHours: string;
  issueSyncEnabled: boolean;
  issueRepo: string;
  pollMinutes: number;
  pageLimit: number;
  maxRepairRetries: number;
  entailmentThreshold: number;
  minContentRecall: number;
  minTailoringScore: number;
  browserNotifications: boolean;
  models: {
    qualify: string;
    resume_writer: string;
    fact_checker: string;
    final_reviewer: string;
    form_answerer: string;
  };
}

export type ConfirmModalConfig =
  | {
      tier: 1;
      title: string;
      description: string;
      confirmLabel: string;
      onConfirm: () => void;
    }
  | {
      tier: 2;
      title: string;
      description: string;
      previewLines: string[];
      confirmLabel: string;
      onConfirm: () => void;
    }
  | {
      tier: 3;
      title: string;
      description: string;
      confirmWord: string;
      confirmLabel: string;
      onConfirm: () => void;
    };
