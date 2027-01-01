export type SourceKind = "company" | "regulator" | "researcher" | "news" | "other";

export type CandidateStatus = "waiting" | "needs-review" | "extracted";

export interface HnStory {
  id: number;
  title: string;
  url: string | null;
  createdAt: string;
  points: number;
  commentCount: number;
  hnUrl: string;
}

export interface RankedSource {
  url: string;
  host: string;
  kind: SourceKind;
  rank: number;
  foundIn: "story" | "comment";
}

export interface Claim {
  claim: string;
  quote: string;
  sourceUrl: string;
  attribution: string;
}

export interface TimelineEvent {
  date: string;
  event: string;
  quote: string;
  sourceUrl: string;
  attribution: string;
}

export interface AttackStep {
  id: string;
  label: string;
  detail?: string;
}

export interface Breakdown {
  slug: string;
  status: "draft" | "published" | "sample";
  title: string;
  dek: string;
  organization: string;
  incidentDate: string;
  publishedAt?: string;
  reviewedBy?: string;
  sampleNote?: string;
  hnStories: HnStory[];
  sources: Array<{
    id: string;
    title: string;
    url: string;
    publisher: string;
    kind: SourceKind;
    retrievedAt: string;
  }>;
  whatHappened: Claim[];
  entryPoint: Claim[];
  rootCause: Claim[];
  whatMadeItWorse: Claim[];
  whatFixedIt: Claim[];
  lessons: Claim[];
  timeline: TimelineEvent[];
  attackPath: AttackStep[];
}

export interface DraftCandidate {
  id: string;
  status: CandidateStatus;
  createdAt: string;
  organizationGuess: string;
  stories: HnStory[];
  sources: RankedSource[];
  primarySources: RankedSource[];
  notes: string[];
  breakdown: Breakdown | null;
  llmUsed: boolean;
}
