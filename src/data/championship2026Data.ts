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
  "JR-0",
  "JR-1",
  "JR-2",
  "JR-3",
  "SK-0",
  "SK-1",
  "SK-2",
  "SK-3",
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
  "SR-0",
  "SR-1",
  "SR-2",
  "SR-3",
  "JVM-0",
  "JVM-1",
  "JVM-2",
  "VM-0",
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
  /** Structured per-track achievement lines for clear card presentation */
  achievementDetails?: string[];
  /** Verified student video testimonial path (only rendered when publicDisplayApproved & parentConsentVerified) */
  videoUrl?: string;
  videoQuote?: string;
  videoTakeaway?: string;
  videoTranscript?: string;
  videoConsentNote?: string;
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

export interface CohortScoreEntry {
  sr: number;
  ref: string;
  name: string;
  track: "Abacus" | "Vedic Maths";
  level: string;
  marks: number;
  timing: string;
  isChampion?: boolean;
  awardBadge?: "1st Batch Topper" | "2nd Batch Topper" | "3rd Batch Topper";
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
  /** Full 56-entry reconciled scoreboard (National Champions #1-#2, then sorted by Level, Marks DESC, Timing DESC) */
  cohortResults: CohortScoreEntry[];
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
  felicitationNote:
    "IIT Delhi Award Ceremony (22 Dec 2026): National Champions Arnav Nitin Patil (Vedic Math & Abacus Math) and Manasvi Yogesh Bagul (Abacus Math) will be honoured at IIT Delhi. Across all 56 AAA exam entries: 37 scored 100% (31/50 Abacus • 6/6 Vedic Maths), 5 scored 99%, 8 scored 98%, and 1 each scored 97%, 96%, 95%, 94%, 88%, and 80%. 15 AAA Batch Toppers (8 First, 4 Second, 3 Third) announced by AVAS on 10 December 2026.",
  officialPortalUrl: "https://abacus-vedicmaths.com/nlc-2026/",
  blogSlug: "national-level-abacus-vedic-maths-championship-2026",
  blogPath: "/blog/national-level-abacus-vedic-maths-championship-2026",
  newsPath: "/news#news-nlc-2026",
  showcaseAnchorId: "championship-2026-honor-roll",
  showcasePath: "/showcase#championship-2026-honor-roll",
  resultsStatus: "declared",
  officialVerification: {
    verified: true,
    sourceReference: "AVAS-IIVA-NLC2026-OFFLINE-RESULT-20261208",
    verifiedAt: "2026-12-08T14:19:00+05:30",
  },
  academicApproval: {
    approved: true,
    approvedBy: "Neha Patil (Founder & Academic Director)",
    approvedAt: "2026-12-08T17:19:00+05:30",
  },
  publicationApproval: {
    approved: true,
    approvedBy: "Nitin Patil (Publication Readiness Lead)",
    approvedAt: "2026-12-08T17:19:00+05:30",
  },
  reconciliation: {
    reconciled: true,
    totalParticipants: 56,
    awardWinnersCount: 2,
    nonWinnerParticipantsCount: 54,
    registeredParticipantRefs: Array.from(
      { length: 56 },
      (_, idx) => `NLC26-${String(idx + 1).padStart(2, "0")}`
    ),
    reconciledAt: "2026-12-08T17:18:00+05:30",
  },
  correctionNotice: {
    active: false,
    updatedAt: null,
    summary: "",
  },
  verifiedWinners: [
    {
      id: "nlc26-champ-arnav-patil",
      registrationRef: "NLC26-01",
      displayName: "Arnav Nitin Patil",
      level: "SR-3",
      track: "Both",
      awardTitle: "🏆 Double National Champion (Abacus & Vedic Maths)",
      rankCategory: "Champion",
      publicDisplayApproved: true,
      parentConsentVerified: true,
      achievementDetails: [
        "🧮 Abacus (SR-3): 100/100 • ⏱️ 8 Min & 01 Seconds",
        "⚡ Vedic Maths (JVM-1): 100/100 • ⏱️ 2 Min & 51 Seconds",
      ],
    },
    {
      id: "nlc26-champ-manasvi-bagul",
      registrationRef: "NLC26-02",
      displayName: "Manasvi Yogesh Bagul",
      level: "SR-2",
      track: "Abacus",
      awardTitle: "🏆 National Champion (Abacus)",
      rankCategory: "Champion",
      publicDisplayApproved: true,
      parentConsentVerified: true,
      achievementDetails: [
        "🧮 Abacus (SR-2): 100/100 • ⏱️ 23 Min & 00 Seconds",
      ],
      videoUrl: "/videos/manasvi-bagul-nlc-2026-testimonial.mp4",
      videoQuote:
        "Before joining Arnav Abacus Academy, I did not have much confidence in calculations. You have taught me not only Abacus, but also how to believe in myself and never give up.",
      videoTakeaway:
        "1-year disciplined journey at AAA • 100% accuracy across 4 consecutive levels • Fluent visualization from calculation hesitation to National Champion.",
      videoTranscript:
        "Thank you so much Sir and Ma'am for always inspiring and motivating me. Before joining Arnav Abacus Academy, I did not have much confidence in doing calculations. Because of your guidance, support, and encouragement, I have become much more confident. Now I can do difficult maths calculations quickly and confidently, and I feel so proud of myself. You have taught me not only Abacus, but also how to believe in myself and never give up.",
      videoConsentNote:
        "Voluntary student testimonial recorded prior to National Level Championship 2026 results • Shared with verified parent consent.",
    },
  ],
  cohortResults: [
    { sr: 1, ref: "NLC26-A01", name: "Arnav Nitin Patil", track: "Abacus", level: "SR-3", marks: 100, timing: "08:01", isChampion: true },
    { sr: 2, ref: "NLC26-A02", name: "Manasvi Bagul", track: "Abacus", level: "SR-2", marks: 100, timing: "23:00", isChampion: true },
    { sr: 3, ref: "NLC26-A03", name: "Ovi Vora", track: "Abacus", level: "KG-1", marks: 100, timing: "06:30", awardBadge: "1st Batch Topper" },
    { sr: 4, ref: "NLC26-A04", name: "Daksh Singhal", track: "Abacus", level: "KG-1", marks: 98, timing: "06:00", awardBadge: "3rd Batch Topper" },
    { sr: 5, ref: "NLC26-A05", name: "Sharvil Sable", track: "Abacus", level: "KG-1", marks: 98, timing: "06:28" },
    { sr: 6, ref: "NLC26-A06", name: "Krishiv Khandelwal", track: "Abacus", level: "KG-2", marks: 100, timing: "07:53", awardBadge: "1st Batch Topper" },
    { sr: 7, ref: "NLC26-A07", name: "Aarya Pawar Chaudhary", track: "Abacus", level: "KG-2", marks: 100, timing: "08:21", awardBadge: "2nd Batch Topper" },
    { sr: 8, ref: "NLC26-A08", name: "Hitansh Agarwal", track: "Abacus", level: "JR-0", marks: 100, timing: "05:25", awardBadge: "1st Batch Topper" },
    { sr: 9, ref: "NLC26-A09", name: "Hitanshi Agarwal", track: "Abacus", level: "JR-0", marks: 100, timing: "08:52", awardBadge: "2nd Batch Topper" },
    { sr: 10, ref: "NLC26-A10", name: "Ovi Kadam", track: "Abacus", level: "JR-0", marks: 100, timing: "12:00", awardBadge: "3rd Batch Topper" },
    { sr: 11, ref: "NLC26-A11", name: "Paridhi Singh", track: "Abacus", level: "JR-0", marks: 100, timing: "16:15" },
    { sr: 12, ref: "NLC26-A12", name: "IRA SONAWANE", track: "Abacus", level: "JR-0", marks: 100, timing: "17:03" },
    { sr: 13, ref: "NLC26-A13", name: "Rajvvika Nikam", track: "Abacus", level: "JR-0", marks: 100, timing: "20:14" },
    { sr: 14, ref: "NLC26-A14", name: "Kaira Sharma", track: "Abacus", level: "JR-0", marks: 100, timing: "24:06" },
    { sr: 15, ref: "NLC26-A15", name: "Lekeisha Agrawal", track: "Abacus", level: "JR-0", marks: 98, timing: "19:04" },
    { sr: 16, ref: "NLC26-A16", name: "Vivaan Dabe", track: "Abacus", level: "JR-0", marks: 98, timing: "22:14" },
    { sr: 17, ref: "NLC26-A17", name: "Akshada Arya", track: "Abacus", level: "JR-1", marks: 100, timing: "15:49" },
    { sr: 18, ref: "NLC26-A18", name: "Vrushank Upadhye", track: "Abacus", level: "JR-1", marks: 98, timing: "13:20" },
    { sr: 19, ref: "NLC26-A19", name: "Ishani Satpute", track: "Abacus", level: "JR-1", marks: 98, timing: "18:15" },
    { sr: 20, ref: "NLC26-A20", name: "Arnish Jhamtani", track: "Abacus", level: "JR-3", marks: 100, timing: "31:40" },
    { sr: 21, ref: "NLC26-A21", name: "Paridhi Bansal", track: "Abacus", level: "SK-0", marks: 100, timing: "13:00", awardBadge: "1st Batch Topper" },
    { sr: 22, ref: "NLC26-A22", name: "Sameehan Matsagar", track: "Abacus", level: "SK-0", marks: 100, timing: "17:38" },
    { sr: 23, ref: "NLC26-A23", name: "Ashwath Dhanvijay Patil", track: "Abacus", level: "SK-0", marks: 100, timing: "17:41" },
    { sr: 24, ref: "NLC26-A24", name: "Agastya Dhanvijay Patil", track: "Abacus", level: "SK-0", marks: 100, timing: "22:40" },
    { sr: 25, ref: "NLC26-A25", name: "Atharv Mahant", track: "Abacus", level: "SK-0", marks: 99, timing: "25:30" },
    { sr: 26, ref: "NLC26-A26", name: "Purab Waghe", track: "Abacus", level: "SK-0", marks: 97, timing: "29:00" },
    { sr: 27, ref: "NLC26-A27", name: "Sushmit Arakhrao", track: "Abacus", level: "SK-1", marks: 100, timing: "15:28" },
    { sr: 28, ref: "NLC26-A28", name: "Pranjal Satapathy", track: "Abacus", level: "SK-1", marks: 100, timing: "18:06" },
    { sr: 29, ref: "NLC26-A29", name: "Maiesha Anand", track: "Abacus", level: "SK-1", marks: 100, timing: "20:50" },
    { sr: 30, ref: "NLC26-A30", name: "Maneet Muttepawar", track: "Abacus", level: "SK-1", marks: 100, timing: "26:08" },
    { sr: 31, ref: "NLC26-A31", name: "Prisha Satapathy", track: "Abacus", level: "SK-1", marks: 98, timing: "23:01" },
    { sr: 32, ref: "NLC26-A32", name: "Jivni Jain", track: "Abacus", level: "SK-1", marks: 95, timing: "31:35" },
    { sr: 33, ref: "NLC26-A33", name: "Kriyansh Rahul Chhabria", track: "Abacus", level: "SK-3", marks: 100, timing: "08:00", awardBadge: "1st Batch Topper" },
    { sr: 34, ref: "NLC26-A34", name: "Trisha Sable", track: "Abacus", level: "SR-0", marks: 100, timing: "10:50", awardBadge: "1st Batch Topper" },
    { sr: 35, ref: "NLC26-A35", name: "Tanush Mulay", track: "Abacus", level: "SR-0", marks: 100, timing: "11:04", awardBadge: "2nd Batch Topper" },
    { sr: 36, ref: "NLC26-A36", name: "Tanish Mulay", track: "Abacus", level: "SR-0", marks: 100, timing: "13:13", awardBadge: "3rd Batch Topper" },
    { sr: 37, ref: "NLC26-A37", name: "Spruha Arbune", track: "Abacus", level: "SR-0", marks: 100, timing: "21:00" },
    { sr: 38, ref: "NLC26-A38", name: "Zeel Patil", track: "Abacus", level: "SR-0", marks: 99, timing: "13:00" },
    { sr: 39, ref: "NLC26-A39", name: "Shlok Mahajan", track: "Abacus", level: "SR-0", marks: 99, timing: "18:00" },
    { sr: 40, ref: "NLC26-A40", name: "Ruhaan Motwani", track: "Abacus", level: "SR-0", marks: 99, timing: "29:08" },
    { sr: 41, ref: "NLC26-A41", name: "Navya Patil", track: "Abacus", level: "SR-1", marks: 100, timing: "13:22", awardBadge: "1st Batch Topper" },
    { sr: 42, ref: "NLC26-A42", name: "Spriha Kamath", track: "Abacus", level: "SR-1", marks: 100, timing: "20:01" },
    { sr: 43, ref: "NLC26-A43", name: "Devaansh Ganjoo", track: "Abacus", level: "SR-1", marks: 100, timing: "23:20" },
    { sr: 44, ref: "NLC26-A44", name: "Saksham Arakhrao", track: "Abacus", level: "SR-1", marks: 99, timing: "19:14" },
    { sr: 45, ref: "NLC26-A45", name: "Atharv Titave", track: "Abacus", level: "SR-1", marks: 96, timing: "16:12" },
    { sr: 46, ref: "NLC26-A46", name: "Aarav Vora", track: "Abacus", level: "SR-1", marks: 94, timing: "26:50" },
    { sr: 47, ref: "NLC26-A47", name: "Heer Sharma", track: "Abacus", level: "SR-1", marks: 88, timing: "13:50" },
    { sr: 48, ref: "NLC26-A48", name: "Arnav Pol", track: "Abacus", level: "SR-1", marks: 80, timing: "35:00" },
    { sr: 49, ref: "NLC26-A49", name: "Shreya Asarma", track: "Abacus", level: "SR-2", marks: 100, timing: "38:40" },
    { sr: 50, ref: "NLC26-A50", name: "Mayank Agarwal", track: "Abacus", level: "SR-2", marks: 98, timing: "37:30" },
    { sr: 1, ref: "NLC26-V01", name: "ARNAV NITIN PATIL", track: "Vedic Maths", level: "JVM-1", marks: 100, timing: "02:51", isChampion: true },
    { sr: 2, ref: "NLC26-V02", name: "SHANTANU GHORPADE", track: "Vedic Maths", level: "JVM-0", marks: 100, timing: "14:00", awardBadge: "1st Batch Topper" },
    { sr: 3, ref: "NLC26-V03", name: "ADIYAA DESHMUKH", track: "Vedic Maths", level: "JVM-0", marks: 100, timing: "14:40", awardBadge: "2nd Batch Topper" },
    { sr: 4, ref: "NLC26-V04", name: "ADVIKA GHORPADE", track: "Vedic Maths", level: "VM-0", marks: 100, timing: "19:48" },
    { sr: 5, ref: "NLC26-V05", name: "Mayank Agarwal", track: "Vedic Maths", level: "VM-0", marks: 100, timing: "20:00" },
    { sr: 6, ref: "NLC26-V06", name: "HRIDAY PATNAIK", track: "Vedic Maths", level: "VM-0", marks: 100, timing: "42:00" },
  ],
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
