import assert from "node:assert/strict";
import {
  NATIONAL_CHAMPIONSHIP_2026,
  hasVerifiedChampionshipResults,
  getChampionshipDisclosureState,
  getPublishableChampionshipWinners,
  isValidChampionshipWinner,
  isValidChampionshipLevel,
  areWinnerRecordsReconciled,
  type NationalChampionship2026Config,
  type ChampionshipWinner,
} from "./championship2026Data";

const ALL_56_REFS = Array.from({ length: 56 }, (_, i) => `NLC26-${String(i + 1).padStart(2, "0")}`);

function makeApprovedWinner(overrides: Partial<ChampionshipWinner> = {}): ChampionshipWinner {
  return {
    id: "w-1",
    registrationRef: "NLC26-01",
    displayName: "Sample Champion",
    level: "SR-2",
    track: "Abacus",
    awardTitle: "National Gold Award",
    rankCategory: "Gold",
    publicDisplayApproved: true,
    parentConsentVerified: true,
    ...overrides,
  };
}

function makeApprovedConfig(overrides: Partial<NationalChampionship2026Config> = {}): NationalChampionship2026Config {
  const winners = overrides.verifiedWinners ?? [makeApprovedWinner()];
  return {
    ...NATIONAL_CHAMPIONSHIP_2026,
    resultsStatus: "declared",
    officialVerification: {
      verified: true,
      sourceReference: "AVAS-NLC2026-OFFICIAL-SHEET-01",
      verifiedAt: "2026-12-08T10:00:00+05:30",
    },
    academicApproval: {
      approved: true,
      approvedBy: "Neha Patil (Founder & Academic Director)",
      approvedAt: "2026-12-08T10:30:00+05:30",
    },
    publicationApproval: {
      approved: true,
      approvedBy: "Nitin Patil (Publication Readiness Lead)",
      approvedAt: "2026-12-08T10:45:00+05:30",
    },
    reconciliation: {
      reconciled: true,
      totalParticipants: 56,
      awardWinnersCount: winners.length,
      nonWinnerParticipantsCount: 56 - winners.length,
      registeredParticipantRefs: ALL_56_REFS,
      reconciledAt: "2026-12-08T10:15:00+05:30",
    },
    verifiedWinners: winners,
    ...overrides,
  };
}

console.log("=== AAA NATIONAL CHAMPIONSHIP 2026 PHASE 2A RECONCILIATION & DISCLOSURE SUITE ===");

// Default live Phase 2 state (8 Dec 2026: 2 verified National Champions, 56/56 reconciled)
assert.equal(hasVerifiedChampionshipResults(), true);
assert.equal(getChampionshipDisclosureState(), "declared_public_winners");
assert.equal(NATIONAL_CHAMPIONSHIP_2026.resultsStatus, "declared");
assert.equal(getPublishableChampionshipWinners().length, 2);

// Pre-results ("expected") state still blocks publication
assert.equal(
  hasVerifiedChampionshipResults({
    ...NATIONAL_CHAMPIONSHIP_2026,
    resultsStatus: "expected",
  }),
  false
);

// 1. Identical student names (same name, level, track, different registrationRef -> ACCEPTED)
const twinA = makeApprovedWinner({ id: "w-1", registrationRef: "NLC26-01", displayName: "Aarav Sharma", level: "SR-1", track: "Abacus" });
const twinB = makeApprovedWinner({ id: "w-2", registrationRef: "NLC26-02", displayName: "Aarav Sharma", level: "SR-1", track: "Abacus" });
const identicalNamesConfig = makeApprovedConfig({ verifiedWinners: [twinA, twinB] });
assert.equal(hasVerifiedChampionshipResults(identicalNamesConfig), true);
assert.equal(getPublishableChampionshipWinners(identicalNamesConfig).length, 2);
console.log("✓ PASS: TC-2A-01: Two different students with identical names reconcile via registrationRef");

// 2. Duplicate participant references (registrationRef duplicated -> REJECTED)
const dupRefA = makeApprovedWinner({ id: "w-1", registrationRef: "NLC26-01", displayName: "Student A" });
const dupRefB = makeApprovedWinner({ id: "w-2", registrationRef: "nlc26-01", displayName: "Student B" });
assert.equal(areWinnerRecordsReconciled([dupRefA, dupRefB], ALL_56_REFS), false);
assert.equal(hasVerifiedChampionshipResults(makeApprovedConfig({ verifiedWinners: [dupRefA, dupRefB] })), false);
console.log("✓ PASS: TC-2A-02: Duplicate participant registrationRef rejected");

// 3. Missing or orphan participant references (empty or not in 56 registeredParticipantRefs -> REJECTED)
const missingRef = makeApprovedWinner({ id: "w-1", registrationRef: "" });
const orphanRef = makeApprovedWinner({ id: "w-2", registrationRef: "NLC26-99" });
assert.equal(isValidChampionshipWinner(missingRef), false);
assert.equal(areWinnerRecordsReconciled([orphanRef], ALL_56_REFS), false);
assert.equal(hasVerifiedChampionshipResults(makeApprovedConfig({ verifiedWinners: [orphanRef] })), false);
console.log("✓ PASS: TC-2A-03: Missing and orphan participant references rejected");

// 4. Invalid levels (rejected)
assert.equal(isValidChampionshipLevel("KG-1"), true);
assert.equal(isValidChampionshipLevel("VM"), true);
assert.equal(isValidChampionshipLevel("INVALID-LEVEL"), false);
assert.equal(hasVerifiedChampionshipResults(makeApprovedConfig({ verifiedWinners: [makeApprovedWinner({ level: "INVALID-LEVEL" })] })), false);
console.log("✓ PASS: TC-2A-04: Invalid competition levels rejected");

// 5. Invalid award categories (rejected)
assert.equal(
  isValidChampionshipWinner({ ...makeApprovedWinner(), rankCategory: "Platinum" as ChampionshipWinner["rankCategory"] }),
  false
);
console.log("✓ PASS: TC-2A-05: Invalid award categories rejected");

// 6. Zero official winners (Outcome A: declared_zero_awards)
const zeroWinnersConfig = makeApprovedConfig({ verifiedWinners: [] });
assert.equal(hasVerifiedChampionshipResults(zeroWinnersConfig), true);
assert.equal(getChampionshipDisclosureState(zeroWinnersConfig), "declared_zero_awards");
assert.equal(getPublishableChampionshipWinners(zeroWinnersConfig).length, 0);
console.log("✓ PASS: TC-2A-06: Outcome A (officially verified zero award recipients) supported");

// 7. Winners with no publication consent (Outcome B: declared_consent_restricted; NOT represented as non-winner)
const unconsentedA = makeApprovedWinner({ id: "w-1", registrationRef: "NLC26-01", parentConsentVerified: false });
const internalOnlyB = makeApprovedWinner({ id: "w-2", registrationRef: "NLC26-02", publicDisplayApproved: false });
const noConsentConfig = makeApprovedConfig({ verifiedWinners: [unconsentedA, internalOnlyB] });
assert.equal(hasVerifiedChampionshipResults(noConsentConfig), true);
assert.equal(noConsentConfig.reconciliation.awardWinnersCount, 2);
assert.equal(getChampionshipDisclosureState(noConsentConfig), "declared_consent_restricted");
assert.equal(getPublishableChampionshipWinners(noConsentConfig).length, 0);
console.log("✓ PASS: TC-2A-07: Outcome B (consent-restricted winners preserved in award count, withheld from public)");

// 8. Partially consented winner cohorts (Outcome C: declared_public_winners)
const consentedC = makeApprovedWinner({ id: "w-3", registrationRef: "NLC26-03", displayName: "Consented Winner" });
const partialConfig = makeApprovedConfig({ verifiedWinners: [unconsentedA, consentedC] });
assert.equal(getChampionshipDisclosureState(partialConfig), "declared_public_winners");
assert.equal(partialConfig.reconciliation.awardWinnersCount, 2);
assert.equal(getPublishableChampionshipWinners(partialConfig).length, 1);
assert.equal(getPublishableChampionshipWinners(partialConfig)[0].registrationRef, "NLC26-03");
console.log("✓ PASS: TC-2A-08: Outcome C (partially consented cohort) filters public list while preserving 2 total winners");

// 9. Fully consented winner cohorts (Outcome C: declared_public_winners)
const fullConfig = makeApprovedConfig({ verifiedWinners: [twinA, twinB] });
assert.equal(getChampionshipDisclosureState(fullConfig), "declared_public_winners");
assert.equal(getPublishableChampionshipWinners(fullConfig).length, 2);
console.log("✓ PASS: TC-2A-09: Outcome C (fully consented cohort) displays all approved records");

// 10. Correction & consent-withdrawal scenarios + integer count validation
const withdrawnConfig = makeApprovedConfig({
  verifiedWinners: [{ ...consentedC, parentConsentVerified: false, publicDisplayApproved: false }],
  correctionNotice: {
    active: true,
    updatedAt: "2026-12-09T09:00:00+05:30",
    summary: "Public display removed per parent consent withdrawal.",
  },
});
assert.equal(getChampionshipDisclosureState(withdrawnConfig), "declared_consent_restricted");
assert.equal(getPublishableChampionshipWinners(withdrawnConfig).length, 0);
assert.equal(withdrawnConfig.correctionNotice.active, true);

// Reject non-integer / negative counts
assert.equal(
  hasVerifiedChampionshipResults(
    makeApprovedConfig({
      reconciliation: {
        reconciled: true,
        totalParticipants: 56,
        awardWinnersCount: 1.5,
        nonWinnerParticipantsCount: 54.5,
        registeredParticipantRefs: ALL_56_REFS,
        reconciledAt: "2026-12-08T10:15:00+05:30",
      },
    })
  ),
  false
);
console.log("✓ PASS: TC-2A-10: Consent withdrawal, correction notice, and integer count validation verified");

console.log("=== ALL 10/10 PHASE 2A RECONCILIATION & DISCLOSURE TESTS PASSED ===");
