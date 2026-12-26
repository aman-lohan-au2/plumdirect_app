/**
 * The API's JSON shapes (see plumbdirect_backend/src/utils/dto.ts). Dates
 * arrive as ISO strings; file paths as "/files/..." (use fileUrl()).
 */

export type AccountType = 'customer' | 'plumber' | 'admin' | null;

export type User = { id: string; phone: string; accountType: AccountType };

export type LatLng = { lat: number; lng: number };

/** What a UK postcode resolves to. There is no street address in the postcode itself. */
export type PostcodePlace = {
  postcode: string;
  town: string;
  address: string;
  ward: string;
  region: string;
  country: string;
  lat: number;
  lng: number;
};

// ── Customer side ─────────────────────────────────────────────────────────

export type ResponderStatus = 'interested' | 'shortlisted' | 'declined' | 'withdrawn';

/** A plumber's card on one of the customer's jobs. */
export type CResponder = {
  plumberId: string;
  name: string;
  businessName: string;
  photoUrl: string;
  rating: number | null;
  reviewCount: number;
  completedJobs: number;
  gasSafeVerified: boolean;
  status: ResponderStatus;
  respondedAt: string | null;
  /** A note the plumber sent with his interest. */
  comment?: string;
  declineReason: string | null;
};

export type JobStatus = 'open' | 'hiredPending' | 'hired' | 'closed' | 'expired';
export type Urgency = 'emergency' | 'twoDays' | 'twoWeeks' | 'flexible';

/** One of the customer's jobs. */
export type CJob = {
  id: string;
  category: string;
  categoryName: string;
  title: string;
  description: string;
  answers: Record<string, string>;
  urgency: Urgency;
  isEmergency: boolean;
  property: string;
  photoUrls: string[];
  areaLabel: string;
  outcode: string;
  postcode: string;
  address?: string;
  status: JobStatus;
  responders: CResponder[];
  invitedIds: string[];
  notifiedCount: number;
  hiredPendingPlumberId: string | null;
  hiredPlumberId: string | null;
  progress: string | null;
  etaMinutes: number | null;
  createdAt: string | null;
  closedAt: string | null;
  closeReason: string | null;
  reviewed: boolean;
  /** Mobile numbers of plumbers the customer tapped Interested on. */
  plumberPhones: Record<string, string>;
};

export type CAddress = {
  label: string;
  line: string;
  postcode: string;
  town?: string;
  address?: string;
  lat?: number | null;
  lng?: number | null;
};

export type CustomerMe = {
  name: string;
  email: string;
  phone: string;
  marketing: boolean;
  addresses: CAddress[];
  alerts: Record<string, boolean>;
};

/** A plumber the customer could invite to a job. */
export type RecommendedPlumber = {
  id: string;
  name: string;
  businessName: string;
  photoUrl: string;
  rating: number | null;
  reviewCount: number;
  completedJobs: number;
  gasSafeVerified: boolean;
  distanceMiles: number;
};

export type PostJobResult = { jobId: string; notified: number; areaLabel: string; isEmergency: boolean };

// ── Plumber side ──────────────────────────────────────────────────────────

/** A job in the plumber's feed or on his job screen. Never holds customer contact details. */
export type PFeedJob = {
  id: string;
  title: string;
  category: string;
  categoryName: string;
  description: string;
  answers: Record<string, string>;
  urgency: Urgency;
  isEmergency: boolean;
  gasSafeOnly: boolean;
  property: string;
  photoUrls: string[];
  areaLabel: string;
  outcode: string;
  /** The job's area, rounded to about 1 km. Never the customer's address. */
  approxLocation: LatLng | null;
  distanceMiles: number | null;
  createdAt: string | null;
  status: JobStatus;
  responderCount: number;
  invited: boolean;
  customerFirstName: string;
  hiredPlumberId: string | null;
  progress: string | null;
  /** Posted jobs in more than one month. */
  frequentUser?: boolean;
  /** Hired a plumber on every job they have finished. */
  highHiringIntent?: boolean;
};

/** Where a job sits for this plumber, plus `open` for jobs he hasn't acted on. */
export type JobStage = 'open' | 'interested' | 'shortlisted' | 'hiredPending' | 'won' | 'archived';
export type ArchivedReason = 'declined' | 'hiredSomeoneElse' | 'notHired' | 'closed';

/** The plumber's own record of a job he acted on. */
export type PMyJob = {
  id: string;
  title: string;
  categoryName: string;
  areaLabel: string;
  isEmergency: boolean;
  customerFirstName: string;
  stage: Exclude<JobStage, 'open'>;
  archivedReason: ArchivedReason | null;
  updatedAt: string | null;
};

/** The customer's details, for a plumber they tapped Interested on. */
export type JobContact = {
  customerName: string;
  customerPhone: string;
  postcode: string;
  address?: string;
  town?: string;
  exactLocation: LatLng | null;
};

export type Verification = 'pending' | 'approved' | 'rejected';
export type Subscription = 'trialing' | 'active' | 'pastDue' | 'cancelled';
export type JobProgress = 'enRoute' | 'arrived';
export type CloseReason = 'hired_plumbnow' | 'hired_elsewhere' | 'not_needed' | 'fixed_myself' | 'other';

/** Keys "1" (Monday) to "7" (Sunday): minutes since midnight, or null for a day off. */
export type WorkingHours = Record<string, { start: number; end: number } | null>;

/** The signed-in plumber's full record. */
export type PlumberSelf = {
  id: string;
  displayName: string;
  businessName: string | null;
  phone: string;
  email: string;
  emailVerified: boolean;
  documents: Record<string, string>;
  gasSafeNumber: string | null;
  gasSafeVerified: boolean;
  verification: Verification;
  rejectionReason: string | null;
  baseTown: string;
  basePostcode: string;
  baseAddress?: string;
  baseLocation: LatLng | null;
  serviceRadiusKm: number;
  subscription: Subscription;
  trialEndsAt: string | null;
  completedJobs: number;
  rating: number | null;
  reviewCount: number;
  services: string[];
  bio: string;
  photoUrl: string;
  gallery: string[];
  offersGuarantee: boolean | null;
  workingHours: WorkingHours | null;
  alerts: Record<string, boolean>;
  savedJobIds: string[];
  createdAt: string | null;
};

/** What customers see about a plumber. */
export type PublicProfile = {
  id: string;
  displayName: string;
  businessName: string | null;
  photoUrl: string;
  bio: string;
  gallery: string[];
  rating: number | null;
  reviewCount: number;
  completedJobs: number;
  gasSafeVerified: boolean;
  baseTown: string;
  services: string[];
  offersGuarantee: boolean | null;
  createdAt: string | null;
  verified: boolean;
};

// ── Shared ────────────────────────────────────────────────────────────────

export type UpdateType =
  | 'interest'
  | 'shortlisted'
  | 'confirm_hired'
  | 'hired_confirmed'
  | 'hired_rejected'
  | 'declined'
  | 'job_filled'
  | 'review'
  | 'review_prompt'
  | 'new_job'
  | 'job_posted'
  | 'admin_plumber'
  | 'admin_dispute'
  | 'invited'
  | 'expired'
  | 'account'
  | 'progress'
  | string;

/** A saved notification (Updates tab). */
export type AppUpdate = {
  id: string;
  title: string;
  body: string;
  type: UpdateType;
  jobId: string | null;
  plumberId: string | null;
  read: boolean;
  createdAt: string | null;
};

export type ReviewStatus = 'live' | 'disputed' | 'removed';

export type Review = {
  id: string;
  jobId: string;
  plumberId: string;
  customerFirstName: string;
  areaLabel: string;
  jobTitle: string;
  categoryName: string;
  scores: Record<string, number>;
  overall: number;
  text: string;
  recommend: boolean;
  status: ReviewStatus;
  plumberResponse: string | null;
  respondedAt: string | null;
  disputeReason: string | null;
  createdAt: string | null;
};

/** Push and Updates payload: routes a tap to the right screen. */
export type NotificationData = { type: string; jobId?: string | null; plumberId?: string | null; role?: 'customer' | 'plumber' | 'admin' };

// ── Admin ─────────────────────────────────────────────────────────────────

export type PendingPlumber = {
  id: string;
  displayName: string;
  businessName: string | null;
  phone: string;
  email: string;
  baseTown: string;
  basePostcode: string;
  gasSafeNumber: string | null;
  gasSafeVerified: boolean;
  hasPhotoId: boolean;
  createdAt: string | null;
};

export type AdminMetrics = {
  jobsToday: number;
  /** Last 14 London calendar days, oldest first. */
  jobsByDay: { date: string; count: number }[];
  jobStatus: Record<'open' | 'hiredPending' | 'hired' | 'closed' | 'expired', number>;
  plumbers: Record<'pending' | 'approved' | 'rejected', number>;
  /** Approved plumbers only. */
  subscriptions: Record<'trialing' | 'active' | 'pastDue' | 'cancelled', number>;
  /** Last 30 days, most posted first. */
  topCategories: { name: string; count: number }[];
  customers: number;
  emergencyOpen: number;
  openDisputes: number;
  jobs30d: number;
  hireRatePct: number;
  activePlumbers: number;
  trialingPlumbers: number;
  trialConversionPct: number;
  updatedAt: string;
};
