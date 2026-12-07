/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Single Source of Truth for National Level Abacus & Vedic Maths Championship 2026.
 * Separates verified event metadata & results governance from UI presentation logic.
 *
 * PHASE 2A RECONCILIATION & DISCLOSURE GOVERNANCE:
 * - Primary participant identity is `registrationRef` (NOT `displayName`), so two
 *   different students with identical names reconcile cleanly without collision.
 * - Every winner `registrationRef` must be unique and must exist in
 *   `reconciliation.registeredParticipantRefs` (56 unique registered participants;
 *   zero orphan or duplicate records).
 * - Three distinct declared outcomes are supported:
 *   A. `declared_zero_awards` — officially verified 0 award recipients
 *   B. `declared_consent_restricted` — official award recipients exist (> 0),
 *      but none can be publicly displayed due to missing consent / display approval
 *   C. `declared_public_winners` — official award recipients exist and >= 1
 *      consented, display-approved record is available for public display
 * - Never represent a consent-restricted winner as a non-winner.
 */

export type ChampionshipResultsStatus = "expected" | "declared";

export type ChampionshipDisclosureState =
  | "expected"
  | "declared_zero_awards"
  | "declared_consent_restricted"
  | "declared_public_winners";

/**
 * Provisionally mapped from existing AAA curriculum/blog documentation.
 * Must be confirmed against the authoritative AVAS/IIVA official result sheet
 * prior to Phase 2 publication.
 */
export const OFFICIAL_CHAMPIONSHIP_LEVELS = new Set<string>([
  "KG-1",
  "KG-2",
  "J-1",
  "J-2",
  "J-3",
  "J-4",
  "L1",
  "L2",
  "L3",
  "L4",
  "L5",
  "L6",
  "L7",
  "L8",
  "LEVEL 1",
  "LEVEL 2",
  "LEVEL 3",
  "LEVEL 4",
  "LEVEL 5",
  "LEVEL 6",
  "LEVEL 7",
  "LEVEL 8",
  "SR-1",
  "SR-2",
  "SR-3",
  "JVM-0",
  "JVM-1",
  "JVM-2",
  "VM",
]);

export const OFFICIAL_AWARD_CATEGORIES = new Set<ChampionshipWinner["rankCategory"]>([
  "Champion",
  "Gold",
  "Silver",
  "Bronze",
  "Merit",
]);

export interface ChampionshipWinner {
  id: string;
  /** Unique internal participant registration reference (e.g., "NLC26-01") */
  registrationRef: string;
  displayName: string;
  level: string;
  track: "Abacus" | "Vedic Maths" | "Both";
  awardTitle: string;
  rankCategory: "Champion" | "Gold" | "Silver" | "Bronze" | "Merit";
  /** Internal recognition vs public website display permission */
  publicDisplayApproved: boolean;
  /** Parent publication consent verified offline (boolean flag only; no PII/evidence in bundle) */
  parentConsentVerified: boolean;
  /** Approved student photograph path (only rendered when publicDisplayApproved & parentConsentVerified) */
  photoUrl?: string;
  /** Accessible alt text for approved student photograph */
  photoAlt?: string;
}

export interface OfficialVerificationGate {
  verified: boolean;
  /** Non-confidential reference code (e.g., "AVAS-NLC2026-RESULT-SHEET-V1") */
  sourceReference: string;
  /** ISO-8601 timestamp when official result sheet was verified */
  verifiedAt: string | null;
}

export interface ApprovalSignOff {
  approved: boolean;
  /** Approving authority name/role (no personal contact info) */
  approvedBy: string | null;
  /** ISO-8601 timestamp when approval was granted */
  approvedAt: string | null;
}

export interface ReconciliationSummary {
  reconciled: boolean;
  totalParticipants: number;
  awardWinnersCount: number;
  nonWinnerParticipantsCount: number;
  /** Non-PII list of all 56 unique internal registration references */
  registeredParticipantRefs: string[];
  reconciledAt: string | null;
}

export interface CorrectionNotice {
  active: boolean;
  updatedAt: string | null;
  summary: string;
}

export interface NationalChampionship2026Config {
  id: string;
  anchorId: string;
  eventName: string;
  positioningLine: string;
  organiser: string;
  poweredBy: string;
  partnerCredentials: string;
  examDate: string;
  expectedResultDate: string;
  officialCenter: string;
  participantsCount: number;
  levelsCount: number;
  abacusLevelsRange: string;
  vedicLevelsRange: string;
  mockBenchmarkNote: string;
  felicitationNote: string;
  officialPortalUrl: string;
  blogSlug: string;
  blogPath: string;
  newsPath: string;
  showcaseAnchorId: string;
  showcasePath: string;
  resultsStatus: ChampionshipResultsStatus;
  officialVerification: OfficialVerificationGate;
  /** Academic accuracy approval (Neha Patil) */
  academicApproval: ApprovalSignOff;
  /** Publication readiness approval (Nitin Patil) */
  publicationApproval: ApprovalSignOff;
  /** Participant vs Award Winner reconciliation */
  reconciliation: ReconciliationSummary;
  /** Controlled post-publication correction notice */
  correctionNotice: CorrectionNotice;
  verifiedWinners: ChampionshipWinner[];
}

export const NATIONAL_CHAMPIONSHIP_2026: NationalChampionship2026Config = {
  id: "nlc-2026",
  anchorId: "news-nlc-2026",
  eventName: "National Level Abacus & Vedic Maths Championship 2026",
  positioningLine: "56 Students. 15 Levels. One Journey of Mathematical Growth.",
  organiser: "AVAS (Abacus and Vedic Arithmetics Study)",
  poweredBy: "IIVA Book of Records",
  partnerCredentials: "NSDC Approved Training Partner & NCERT Content Partner",
  examDate: "Sunday, 18 October 2026",
  expectedResultDate: "8 December 2026",
  officialCenter: "Arnav Abacus Academy, Wakad, Pune",
  participantsCount: 56,
  levelsCount: 15,
  abacusLevelsRange: "KG-1 to SR-3",
  vedicLevelsRange: "JVM-0 to VM",
  mockBenchmarkNote:
    "Approximately 40% of participating students solved 100 questions with 100% accuracy in under 20 minutes during mock-paper practice.",
  felicitationNote: "",
  officialPortalUrl: "https://abacus-vedicmaths.com/nlc-2026/",
  blogSlug: "national-level-abacus-vedic-maths-championship-2026",
  blogPath: "/blog/national-level-abacus-vedic-maths-championship-2026",
  newsPath: "/news#news-nlc-2026",
  showcaseAnchorId: "championship-2026-honor-roll",
  showcasePath: "/showcase#championship-2026-honor-roll",
  resultsStatus: "expected",
  officialVerification: {
    verified: false,
    sourceReference: "",
    verifiedAt: null,
  },
  academicApproval: {
    approved: false,
    approvedBy: null,
    approvedAt: null,
  },
  publicationApproval: {
    approved: false,
    approvedBy: null,
    approvedAt: null,
  },
  reconciliation: {
    reconciled: false,
    totalParticipants: 56,
    awardWinnersCount: 0,
    nonWinnerParticipantsCount: 0,
    registeredParticipantRefs: [],
    reconciledAt: null,
  },
  correctionNotice: {
    active: false,
    updatedAt: null,
    summary: "",
  },
  verifiedWinners: [],
};

const VALID_TRACKS = new Set<ChampionshipWinner["track"]>(["Abacus", "Vedic Maths", "Both"]);

function isNonEmptyString(val: unknown): val is string {
  return typeof val === "string" && val.trim().length > 0;
}

function isValidIsoTimestamp(val: unknown): val is string {
  if (!isNonEmptyString(val)) return false;
  const parsed = Date.parse(val);
  return !Number.isNaN(parsed);
}

export function isValidChampionshipLevel(level: unknown): boolean {
  if (!isNonEmptyString(level)) return false;
  return OFFICIAL_CHAMPIONSHIP_LEVELS.has(level.trim().toUpperCase());
}

/**
 * Validates structural integrity, registrationRef, official level, and official
 * award category of an individual winner record.
 */
export function isValidChampionshipWinner(winner: unknown): winner is ChampionshipWinner {
  if (!winner || typeof winner !== "object") return false;
  const w = winner as Partial<ChampionshipWinner>;
  return (
    isNonEmptyString(w.id) &&
    isNonEmptyString(w.registrationRef) &&
    isNonEmptyString(w.displayName) &&
    isValidChampionshipLevel(w.level) &&
    isNonEmptyString(w.awardTitle) &&
    typeof w.track === "string" &&
    VALID_TRACKS.has(w.track as ChampionshipWinner["track"]) &&
    typeof w.rankCategory === "string" &&
    OFFICIAL_AWARD_CATEGORIES.has(w.rankCategory as ChampionshipWinner["rankCategory"]) &&
    typeof w.publicDisplayApproved === "boolean" &&
    typeof w.parentConsentVerified === "boolean"
  );
}

/**
 * Validates that every record in `verifiedWinners` is structurally valid, has a
 * unique `id` and unique `registrationRef` (allowing identical student names across
 * distinct registrations), and matches `registeredParticipantRefs` with zero orphans.
 */
export function areWinnerRecordsReconciled(
  winners: unknown,
  registeredParticipantRefs: unknown
): winners is ChampionshipWinner[] {
  if (!Array.isArray(winners) || !Array.isArray(registeredParticipantRefs)) return false;

  const registeredSet = new Set<string>();
  for (const ref of registeredParticipantRefs) {
    if (!isNonEmptyString(ref)) return false;
    const normRef = ref.trim().toUpperCase();
    if (registeredSet.has(normRef)) return false; // duplicate registered ref
    registeredSet.add(normRef);
  }

  const seenIds = new Set<string>();
  const seenRegRefs = new Set<string>();

  for (const item of winners) {
    if (!isValidChampionshipWinner(item)) return false;
    const normId = item.id.trim().toLowerCase();
    const normRegRef = item.registrationRef.trim().toUpperCase();
    if (seenIds.has(normId) || seenRegRefs.has(normRegRef)) {
      return false; // duplicate winner id or duplicate participant registrationRef
    }
    if (!registeredSet.has(normRegRef)) {
      return false; // orphan winner record not in official 56-participant registration list
    }
    seenIds.add(normId);
    seenRegRefs.add(normRegRef);
  }

  return true;
}

/**
 * Returns only valid, reconciled winner records that have BOTH explicit parent consent
 * AND public display permission (distinguishing internal awards from public display).
 */
export function getPublishableChampionshipWinners(
  config: NationalChampionship2026Config = NATIONAL_CHAMPIONSHIP_2026
): ChampionshipWinner[] {
  if (!areWinnerRecordsReconciled(config.verifiedWinners, config.reconciliation?.registeredParticipantRefs)) {
    return [];
  }
  return config.verifiedWinners.filter(
    (winner) => winner.parentConsentVerified === true && winner.publicDisplayApproved === true
  );
}

/**
 * Master Phase 2 publication gate. Enforces:
 * 1. resultsStatus === "declared"
 * 2. Official verification flag, source reference, and valid ISO timestamp
 * 3. Academic accuracy approval (Neha Patil) with valid ISO timestamp
 * 4. Publication readiness approval (Nitin Patil) with valid ISO timestamp
 * 5. Exact integer reconciliation of all 56 unique registered participants:
 *    - `reconciled === true`
 *    - Integer counts >= 0
 *    - `totalParticipants === config.participantsCount` (56)
 *    - `registeredParticipantRefs.length === totalParticipants` (56 unique refs)
 *    - `awardWinnersCount + nonWinnerParticipantsCount === totalParticipants`
 *    - `awardWinnersCount === verifiedWinners.length`
 *    - Zero duplicate or orphan winner records
 */
export function hasVerifiedChampionshipResults(
  config: NationalChampionship2026Config = NATIONAL_CHAMPIONSHIP_2026
): boolean {
  if (config.resultsStatus !== "declared") return false;

  const ov = config.officialVerification;
  if (!ov || ov.verified !== true || !isNonEmptyString(ov.sourceReference) || !isValidIsoTimestamp(ov.verifiedAt)) {
    return false;
  }

  const aa = config.academicApproval;
  if (!aa || aa.approved !== true || !isNonEmptyString(aa.approvedBy) || !isValidIsoTimestamp(aa.approvedAt)) {
    return false;
  }

  const pa = config.publicationApproval;
  if (!pa || pa.approved !== true || !isNonEmptyString(pa.approvedBy) || !isValidIsoTimestamp(pa.approvedAt)) {
    return false;
  }

  const rec = config.reconciliation;
  if (
    !rec ||
    rec.reconciled !== true ||
    !Number.isInteger(rec.totalParticipants) ||
    !Number.isInteger(rec.awardWinnersCount) ||
    !Number.isInteger(rec.nonWinnerParticipantsCount) ||
    rec.totalParticipants !== config.participantsCount ||
    rec.awardWinnersCount < 0 ||
    rec.nonWinnerParticipantsCount < 0 ||
    rec.awardWinnersCount + rec.nonWinnerParticipantsCount !== rec.totalParticipants ||
    !Array.isArray(rec.registeredParticipantRefs) ||
    rec.registeredParticipantRefs.length !== rec.totalParticipants ||
    !isValidIsoTimestamp(rec.reconciledAt)
  ) {
    return false;
  }

  if (!areWinnerRecordsReconciled(config.verifiedWinners, rec.registeredParticipantRefs)) {
    return false;
  }

  if (rec.awardWinnersCount !== config.verifiedWinners.length) {
    return false;
  }

  return true;
}

/**
 * Distinguishes the three official declared outcomes from the pre-results state:
 * - "expected": Pre-results or incomplete governance
 * - "declared_zero_awards": Outcome A — Official verification confirmed 0 award recipients
 * - "declared_consent_restricted": Outcome B — Official award recipients exist (> 0),
 *   but 0 are publicly displayable due to missing consent / public display approval
 * - "declared_public_winners": Outcome C — Official award recipients exist and >= 1
 *   approved record is available for public display
 */
export function getChampionshipDisclosureState(
  config: NationalChampionship2026Config = NATIONAL_CHAMPIONSHIP_2026
): ChampionshipDisclosureState {
  if (!hasVerifiedChampionshipResults(config)) {
    return "expected";
  }
  if (config.reconciliation.awardWinnersCount === 0) {
    return "declared_zero_awards";
  }
  if (getPublishableChampionshipWinners(config).length === 0) {
    return "declared_consent_restricted";
  }
  return "declared_public_winners";
}
