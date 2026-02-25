// ─── Role ───────────────────────────────────────────────────────────────────

export interface Role {
  id: string;
  label: string;
  emoji: string;
  tagline: string;
  costume: string;
  accessories: string[];
  accentColor: string; // hex
}

// ─── Job / Generation ────────────────────────────────────────────────────────

export type JobStatus =
  | "idle"
  | "uploading"
  | "generating"
  | "scoring"
  | "regenerating"
  | "done"
  | "failed";

export interface GenerateRequest {
  imageBase64: string; // data:image/...;base64,...
  role: string;        // Role.id
  name: string;
  accessories: string[];
  shelfWear: boolean;
}

export interface GenerateResponse {
  jobId: string;
}

export interface JobRecord {
  id: string;
  status: JobStatus;
  progress: number;          // 0–100
  previewUrl?: string;       // watermarked S3/local URL
  hdUrl?: string;            // full-res S3 URL (gated)
  score?: number;            // realism rubric 0–60
  error?: string;
  retryCount: number;
  paidAt?: string;           // ISO timestamp when Stripe confirmed
  createdAt: string;
}

export interface StatusResponse {
  status: JobStatus;
  progress: number;
  previewUrl?: string;
  hdUrl?: string;            // only returned after payment
  paymentToken?: string;     // opaque token to attach to Stripe metadata
  score?: number;
  error?: string;
}

// ─── Bakeoff ─────────────────────────────────────────────────────────────────

export type BakeoffProvider = "fal" | "openai" | "replicate";

export interface BakeoffCandidate {
  id: string;             // e.g. "fal-ultra"
  label: string;          // human name
  provider: BakeoffProvider;
  modelId: string;        // e.g. "fal-ai/flux-pro/v1.1-ultra"
  promptVariant: "A" | "B" | "C";
  params?: Record<string, unknown>;
}

export interface RealismScores {
  photorealism: number;          // 0-10
  packagingAuthenticity: number; // 0-10
  typographyRealism: number;     // 0-10
  reflectionRealism: number;     // 0-10
  retailBeliavability: number;   // 0-10
  absenceOfArtifacts: number;    // 0-10
  total: number;                 // sum, max 60
}

export interface BakeoffResult {
  candidateId: string;
  imageUrl: string;
  scores: RealismScores;
  passed: boolean;           // total >= 42 (70%)
  judgeComments: string;
  generationMs: number;
}

export interface BakeoffReport {
  runAt: string;
  winner: BakeoffCandidate;
  results: BakeoffResult[];
  summary: string;
}

// ─── Image Model Config (written by bakeoff) ─────────────────────────────────

export interface ImageModelConfig {
  provider: BakeoffProvider;
  modelId: string;
  promptVariant: "A" | "B" | "C";
  params: Record<string, unknown>;
  selectedAt: string;
  bakeoffScore: number;
}
