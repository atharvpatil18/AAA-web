/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Shared Honor Roll metrics & verified winner / empty-state renderer
 * for National Level Abacus & Vedic Maths Championship 2026.
 *
 * Distinguishes all 4 states cleanly:
 * - expected (pre-results)
 * - declared_zero_awards (Outcome A: verified 0 award winners)
 * - declared_consent_restricted (Outcome B: verified winners > 0, none consented for public display)
 * - declared_public_winners (Outcome C: verified winners > 0 with >= 1 consented public record)
 */

import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Play } from "lucide-react";
import {
  ChampionshipWinner,
  CohortScoreEntry,
  NATIONAL_CHAMPIONSHIP_2026,
  getChampionshipDisclosureState,
  getPublishableChampionshipWinners,
} from "../data/championship2026Data";
import { useLanguage } from "../lib/LanguageContext";
import ShareButton from "./ShareButton";
import ChampionVideoModal from "./ChampionVideoModal";

const BATCH_TOPPER_BADGE_CLASSES: Record<NonNullable<CohortScoreEntry["awardBadge"]>, string> = {
  "1st Batch Topper": "bg-emerald-100 text-emerald-900 border-emerald-700",
  "2nd Batch Topper": "bg-sky-100 text-sky-900 border-sky-700",
  "3rd Batch Topper": "bg-orange-100 text-orange-900 border-orange-700",
};

interface ChampionshipHonorRollContentProps {
  /** Use compact 2-col winner grid inside modals vs 3-col on Showcase */
  layout?: "modal" | "page";
}

export default function ChampionshipHonorRollContent({
  layout = "page",
}: ChampionshipHonorRollContentProps) {
  const { t } = useLanguage();
  const [searchParams] = useSearchParams();
  const openScoresParam = searchParams.get("scores") === "all";
  const initialStudentQuery = searchParams.get("student") || "";
  const [showAllCohort, setShowAllCohort] = useState(openScoresParam || Boolean(initialStudentQuery));
  const [activeTrackTab, setActiveTrackTab] = useState<"Abacus" | "Vedic Maths">("Abacus");
  const [searchQuery, setSearchQuery] = useState(initialStudentQuery);
  const [activeVideoWinner, setActiveVideoWinner] = useState<ChampionshipWinner | null>(null);

  useEffect(() => {
    if (openScoresParam || initialStudentQuery) {
      setShowAllCohort(true);
      if (initialStudentQuery) setSearchQuery(initialStudentQuery);
      if (layout === "page") {
        const timer = window.setTimeout(() => {
          document.getElementById("nlc-2026-all-scores")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 180);
        return () => window.clearTimeout(timer);
      }
    }
  }, [openScoresParam, initialStudentQuery, layout]);
  const disclosureState = getChampionshipDisclosureState();
  const isDeclared = disclosureState !== "expected";
  const publishableWinners =
    disclosureState === "declared_public_winners" ? getPublishableChampionshipWinners() : [];

  const metricsGridClass =
    layout === "modal" ? "grid grid-cols-1 sm:grid-cols-3 gap-3" : "grid grid-cols-1 sm:grid-cols-3 gap-4";
  const winnerGridClass =
    layout === "modal"
      ? "grid grid-cols-1 sm:grid-cols-2 gap-3"
      : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4";

  const cohortEntries = NATIONAL_CHAMPIONSHIP_2026.cohortResults || [];
  const abacusEntries = cohortEntries.filter((e) => e.track === "Abacus");
  const vedicEntries = cohortEntries.filter((e) => e.track === "Vedic Maths");
  const abacusChampionCount = abacusEntries.filter((e) => e.isChampion).length;
  const vedicChampionCount = vedicEntries.filter((e) => e.isChampion).length;
  const totalChampionTitles = abacusChampionCount + vedicChampionCount;
  const winnersMetricValue = isDeclared ? totalChampionTitles : t("nlc2026WinnersAwaited");

  const batchToppers1st = cohortEntries.filter((e) => e.awardBadge === "1st Batch Topper");
  const batchToppers2nd = cohortEntries.filter((e) => e.awardBadge === "2nd Batch Topper");
  const batchToppers3rd = cohortEntries.filter((e) => e.awardBadge === "3rd Batch Topper");
  const activeTrackEntries = activeTrackTab === "Abacus" ? abacusEntries : vedicEntries;

  const enrichedTrackEntries = (() => {
    const levelCounts = new Map<string, number>();
    const levelGroupIndex = new Map<string, number>();
    let nonChampionGroupCounter = 0;

    return activeTrackEntries.map((entry) => {
      const nextSeq = (levelCounts.get(entry.level) ?? 0) + 1;
      levelCounts.set(entry.level, nextSeq);

      if (entry.isChampion) {
        return {
          ...entry,
          levelSeq: nextSeq,
          levelGroupIdx: -1,
          isLevelStart: false,
        };
      }

      const isLevelStart = !levelGroupIndex.has(entry.level);
      if (isLevelStart) {
        levelGroupIndex.set(entry.level, nonChampionGroupCounter++);
      }

      return {
        ...entry,
        levelSeq: nextSeq,
        levelGroupIdx: levelGroupIndex.get(entry.level) ?? 0,
        isLevelStart,
      };
    });
  })();

  const filteredCohort = searchQuery.trim()
    ? enrichedTrackEntries.filter((entry) => {
        const q = searchQuery.trim().toLowerCase();
        return (
          entry.name.toLowerCase().includes(q) ||
          entry.level.toLowerCase().includes(q)
        );
      })
    : enrichedTrackEntries;

  return (
    <div className="space-y-5">
      {/* Verified Cohort Metrics (Participants vs Levels vs National Champions) */}
      <div className={metricsGridClass}>
        <div className="bg-amber-50 border-2 border-vibrant-dark rounded-2xl p-3 sm:p-4 text-center">
          <span className="font-display font-black text-2xl sm:text-3xl text-amber-700 block">
            {NATIONAL_CHAMPIONSHIP_2026.participantsCount}
          </span>
          <span className="text-[10px] sm:text-xs font-black text-vibrant-dark block mt-0.5">
            {t("nlc2026ParticipantsLabel")}
          </span>
        </div>
        <div className="bg-teal-50 border-2 border-vibrant-dark rounded-2xl p-3 sm:p-4 text-center">
          <span className="font-display font-black text-2xl sm:text-3xl text-teal-700 block">
            {NATIONAL_CHAMPIONSHIP_2026.levelsCount}
          </span>
          <span className="text-[10px] sm:text-xs font-black text-vibrant-dark block mt-0.5">
            {t("nlc2026LevelsLabel")}
          </span>
        </div>
        <div className="bg-orange-50 border-2 border-vibrant-dark rounded-2xl p-3 sm:p-4 text-center">
          <span className="font-display font-black text-2xl sm:text-3xl text-vibrant-orange block">
            {winnersMetricValue}
          </span>
          <span className="text-[10px] sm:text-xs font-black text-vibrant-dark block mt-0.5">
            {t("nlc2026WinnersLabel")}
          </span>
          {isDeclared && (
            <span className="text-[10px] font-bold text-slate-600 block mt-0.5">
              Abacus: {abacusChampionCount} • Vedic Maths: {vedicChampionCount}
            </span>
          )}
        </div>
      </div>

      {isDeclared ? (
        <div className="space-y-4">
          {NATIONAL_CHAMPIONSHIP_2026.felicitationNote && (
            <div className="p-4 sm:p-5 bg-amber-50 border-2 border-amber-300 rounded-2xl space-y-3 text-vibrant-dark">
              <div className="flex items-start gap-2.5">
                <span className="text-base leading-none mt-0.5" aria-hidden="true">🏆</span>
                <div className="text-xs sm:text-sm leading-relaxed">
                  <span className="font-black text-amber-900">IIT Delhi Award Ceremony (22 Dec 2026): </span>
                  <span className="font-semibold text-slate-800">
                    National Champions <strong>Arnav Nitin Patil</strong> (Vedic Math &amp; Abacus Math) and{" "}
                    <strong>Manasvi Yogesh Bagul</strong> (Abacus Math) will be honoured at IIT Delhi.
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-amber-200/80 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-black uppercase tracking-wider text-amber-900">
                    🎯 Cohort Accuracy Highlights (56 Exam Entries)
                  </span>
                  <span className="text-[10.5px] font-black px-2.5 py-0.5 rounded-full bg-white border border-amber-300 text-vibrant-dark">
                    ⏱️ 45 Min Allotted • Abacus: 100 Qs | Vedic: 50 Qs
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div className="bg-white border border-amber-200 rounded-xl px-2.5 py-2 text-center">
                    <span className="font-display font-black text-base sm:text-lg text-emerald-700 block">37</span>
                    <span className="text-[10px] sm:text-[11px] font-black text-vibrant-dark block">100% Score</span>
                    <span className="text-[9.5px] font-semibold text-gray-500 block">31/50 Abacus • 6/6 Vedic</span>
                  </div>
                  <div className="bg-white border border-amber-200 rounded-xl px-2.5 py-2 text-center">
                    <span className="font-display font-black text-base sm:text-lg text-teal-700 block">5</span>
                    <span className="text-[10px] sm:text-[11px] font-black text-vibrant-dark block">99% Score</span>
                    <span className="text-[9.5px] font-semibold text-gray-500 block">Abacus</span>
                  </div>
                  <div className="bg-white border border-amber-200 rounded-xl px-2.5 py-2 text-center">
                    <span className="font-display font-black text-base sm:text-lg text-sky-700 block">8</span>
                    <span className="text-[10px] sm:text-[11px] font-black text-vibrant-dark block">98% Score</span>
                    <span className="text-[9.5px] font-semibold text-gray-500 block">Abacus</span>
                  </div>
                  <div className="bg-white border border-amber-200 rounded-xl px-2.5 py-2 text-center">
                    <span className="font-display font-black text-base sm:text-lg text-vibrant-orange block">6</span>
                    <span className="text-[10px] sm:text-[11px] font-black text-vibrant-dark block">80%–97% Score</span>
                    <span className="text-[9.5px] font-semibold text-gray-500 block">97, 96, 95, 94, 88, 80</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {NATIONAL_CHAMPIONSHIP_2026.correctionNotice.active &&
            NATIONAL_CHAMPIONSHIP_2026.correctionNotice.summary && (
              <div
                role="status"
                className="p-3.5 bg-sky-50 border-2 border-sky-300 rounded-2xl text-xs font-semibold text-slate-800"
              >
                <span className="font-black uppercase tracking-wider text-sky-800 mr-1.5">
                  Correction Update:
                </span>
                {NATIONAL_CHAMPIONSHIP_2026.correctionNotice.summary}
              </div>
            )}

          {disclosureState === "declared_public_winners" && (
            <>
              <div className={winnerGridClass}>
                {publishableWinners.map((winner) => (
                  <div
                    key={winner.id}
                    className="relative overflow-hidden p-4 bg-gradient-to-br from-white via-white to-amber-50/60 border-2 border-vibrant-dark rounded-2xl shadow-[3px_3px_0_0_#1A2E35] space-y-2.5"
                  >
                    <div
                      className="pointer-events-none absolute -top-8 -right-8 w-28 h-28 rounded-full bg-amber-300/25 blur-xl"
                      aria-hidden="true"
                    />
                    {winner.photoUrl && (
                      <div className="aspect-[4/3] w-full rounded-xl overflow-hidden border border-vibrant-dark/20 bg-slate-100">
                        <img
                          src={winner.photoUrl}
                          alt={winner.photoAlt || `${winner.displayName} — ${winner.awardTitle}`}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      </div>
                    )}
                    <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-vibrant-gold text-vibrant-dark border border-vibrant-dark inline-block max-w-full leading-snug">
                      {winner.awardTitle}
                    </span>
                    <h3 className="font-display font-black text-base sm:text-lg text-vibrant-dark">
                      {winner.displayName}
                    </h3>
                    {winner.achievementDetails && winner.achievementDetails.length > 0 ? (
                      <ul className="space-y-1 pt-0.5">
                        {winner.achievementDetails.map((line, i) => (
                          <li
                            key={i}
                            className="text-xs font-bold text-slate-700 bg-amber-50/70 border border-amber-200 rounded-lg px-2.5 py-1"
                          >
                            {line}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs font-bold text-gray-600">
                        {winner.track} • {winner.level}
                      </p>
                    )}
                    {winner.videoUrl && (
                      <button
                        type="button"
                        onClick={() => setActiveVideoWinner(winner)}
                        className="mt-2 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-vibrant-teal hover:bg-teal-700 text-white text-xs font-black uppercase tracking-wider border-2 border-vibrant-dark shadow-[2px_2px_0_0_#1A2E35] transition-all cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                        <span>Watch Student Video Testimonial</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
              {publishableWinners.length < NATIONAL_CHAMPIONSHIP_2026.reconciliation.awardWinnersCount && (
                <p className="text-[11px] sm:text-xs text-gray-600 font-semibold text-center">
                  {t("nlc2026PartialConsentNote")}
                </p>
              )}
            </>
          )}

          {cohortEntries.length > 0 && (
            <div id="nlc-2026-all-scores" className="pt-2 space-y-3 scroll-mt-24">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowAllCohort((prev) => !prev)}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider bg-slate-900 text-white border-2 border-vibrant-dark shadow-[2px_2px_0_0_#1A2E35] hover:bg-slate-800 transition-all cursor-pointer"
                  >
                    <span>
                      {showAllCohort
                        ? `Hide All ${cohortEntries.length} Participant Scores`
                        : `View All ${cohortEntries.length} Participant Scores (Sorted by Level, Marks & Timing)`}
                    </span>
                  </button>
                  <ShareButton
                    title="National Level Abacus & Vedic Maths Championship 2026 — All 56 Scores"
                    text="🏆 Congratulations to our National Champions & all 56 achievers of Arnav Abacus Academy, Wakad, Pune! National Level Abacus & Vedic Maths Championship 2026 Results are out (Arnav Nitin Patil & Manasvi Yogesh Bagul invited to IIT Delhi, with 37/56 scoring 100%). View all 56 participant scores:"
                    url={
                      searchQuery.trim()
                        ? `/showcase?scores=all&student=${encodeURIComponent(searchQuery.trim())}#championship-2026-honor-roll`
                        : "/showcase?scores=all#championship-2026-honor-roll"
                    }
                    size="sm"
                  />
                </div>
                {showAllCohort && (
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search student name or level (e.g. SR-1, JVM-0)..."
                    aria-label="Filter 56 participant results by student name or level"
                    className="px-3.5 py-2 rounded-xl border-2 border-vibrant-dark bg-white text-xs font-bold text-vibrant-dark placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-vibrant-orange w-full sm:w-72"
                  />
                )}
              </div>

              {showAllCohort && (
                <div className="space-y-3">
                  {/* Track Tabs: Abacus (50 Students) vs Vedic Maths (6 Students) + Exam Time Benchmark */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Championship Track Results">
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeTrackTab === "Abacus"}
                        onClick={() => setActiveTrackTab("Abacus")}
                        className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider border-2 border-vibrant-dark transition-all cursor-pointer ${
                          activeTrackTab === "Abacus"
                            ? "bg-vibrant-orange text-white shadow-none"
                            : "bg-white text-vibrant-dark shadow-[2px_2px_0_0_#1A2E35] hover:bg-amber-50"
                        }`}
                      >
                        Abacus ({abacusEntries.length} Students)
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeTrackTab === "Vedic Maths"}
                        onClick={() => setActiveTrackTab("Vedic Maths")}
                        className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider border-2 border-vibrant-dark transition-all cursor-pointer ${
                          activeTrackTab === "Vedic Maths"
                            ? "bg-vibrant-teal text-white shadow-none"
                            : "bg-white text-vibrant-dark shadow-[2px_2px_0_0_#1A2E35] hover:bg-teal-50"
                        }`}
                      >
                        Vedic Maths ({vedicEntries.length} Students)
                      </button>
                    </div>
                    <span className="text-[11px] font-bold text-slate-700 bg-amber-50 border border-amber-300 rounded-lg px-2.5 py-1">
                      ⏱️ Planned Time: <strong>45 Min</strong> for <strong>{activeTrackTab === "Abacus" ? "100" : "50"} Questions</strong>
                    </span>
                  </div>

                  <div className="border-2 border-vibrant-dark rounded-2xl overflow-hidden bg-white">
                    {/* Mobile Card List (< 640px): All fields visible without horizontal scroll */}
                    <div className="sm:hidden max-h-[28rem] overflow-y-auto divide-y divide-slate-200">
                      {filteredCohort.length === 0 ? (
                        <p className="p-4 text-center text-xs font-bold text-gray-500">
                          No matching student found in {activeTrackTab}.
                        </p>
                      ) : (
                        filteredCohort.map((row) => (
                          <div
                            key={row.ref}
                            className={`p-3 space-y-2 ${
                              row.isChampion
                                ? "bg-amber-50/90"
                                : row.levelGroupIdx % 2 === 0
                                  ? "bg-white"
                                  : "bg-teal-50/45"
                            } ${row.isLevelStart ? "border-t-2 border-slate-300" : ""}`}
                          >
                            <div className="flex items-start gap-2 min-w-0">
                              <span className="inline-flex items-center justify-center min-w-[1.75rem] h-6 px-1.5 rounded-lg bg-slate-900 text-white text-[11px] font-black tabular-nums shrink-0">
                                #{row.sr}
                              </span>
                              <div className="min-w-0">
                                <p className="text-sm font-black text-vibrant-dark leading-snug break-words">
                                  {row.name}
                                </p>
                                {row.isChampion && (
                                  <span className="mt-1 inline-block text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-vibrant-gold text-vibrant-dark border border-vibrant-dark">
                                    National Champion
                                  </span>
                                )}
                                {!row.isChampion && row.awardBadge && (
                                  <span
                                    className={`mt-1 inline-block text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${BATCH_TOPPER_BADGE_CLASSES[row.awardBadge]}`}
                                  >
                                    {row.awardBadge}
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="grid grid-cols-3 gap-2">
                              <div className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-center">
                                <p className="text-[9px] font-bold uppercase tracking-wider text-gray-500">Level</p>
                                <p className="text-xs font-black text-teal-800">
                                  {row.level}
                                  {row.levelSeq !== null && (
                                    <span className="ml-1 text-[10px] font-bold text-slate-600">#{row.levelSeq}</span>
                                  )}
                                </p>
                              </div>
                              <div className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-center">
                                <p className="text-[9px] font-bold uppercase tracking-wider text-gray-500">Marks</p>
                                <p className="text-xs font-black text-emerald-700 tabular-nums">{row.marks}/100</p>
                              </div>
                              <div className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-center">
                                <p className="text-[9px] font-bold uppercase tracking-wider text-gray-500">Timing (mm:ss)</p>
                                <p className="text-xs font-black text-vibrant-dark tabular-nums">{row.timing}</p>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Desktop/Tablet Table (>= 640px) */}
                    <div className="hidden sm:block overflow-x-auto max-h-96 overflow-y-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead className="bg-slate-900 text-white sticky top-0 z-10">
                          <tr>
                            <th className="py-2.5 px-3 font-black">#</th>
                            <th className="py-2.5 px-3 font-black">Student Name</th>
                            <th className="py-2.5 px-3 font-black">Level (Seq.)</th>
                            <th className="py-2.5 px-3 font-black">Marks</th>
                            <th className="py-2.5 px-3 font-black">Timing (mm:ss)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {filteredCohort.length === 0 ? (
                            <tr>
                              <td colSpan={5} className="py-4 px-3 text-center text-xs font-bold text-gray-500">
                                No matching student found in {activeTrackTab}.
                              </td>
                            </tr>
                          ) : (
                            filteredCohort.map((row) => (
                              <tr
                                key={row.ref}
                                className={`${
                                  row.isChampion
                                    ? "bg-amber-50/90 font-bold"
                                    : row.levelGroupIdx % 2 === 0
                                      ? "bg-white hover:bg-slate-50"
                                      : "bg-teal-50/45 hover:bg-teal-50/75"
                                } ${row.isLevelStart ? "border-t-2 border-slate-300" : ""}`}
                              >
                                <td className="py-2 px-3 font-black text-vibrant-dark tabular-nums">{row.sr}</td>
                                <td className="py-2 px-3 font-bold text-vibrant-dark">
                                  {row.name}
                                  {row.isChampion && (
                                    <span className="ml-2 inline-block text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-vibrant-gold text-vibrant-dark border border-vibrant-dark">
                                      National Champion
                                    </span>
                                  )}
                                  {!row.isChampion && row.awardBadge && (
                                    <span
                                      className={`ml-2 inline-block text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${BATCH_TOPPER_BADGE_CLASSES[row.awardBadge]}`}
                                    >
                                      {row.awardBadge}
                                    </span>
                                  )}
                                </td>
                                <td className="py-2 px-3 font-black text-teal-800">
                                  <span>{row.level}</span>
                                  {row.levelSeq !== null && (
                                    <span className="ml-1.5 inline-block text-[10px] font-black px-1.5 py-0.5 rounded-md bg-white/90 text-slate-700 border border-slate-300 tabular-nums">
                                      #{row.levelSeq}
                                    </span>
                                  )}
                                </td>
                                <td className="py-2 px-3 font-black text-emerald-700 tabular-nums">{row.marks}</td>
                                <td className="py-2 px-3 text-gray-600 font-semibold tabular-nums">{row.timing}</td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Batch Toppers 3-Tier Honor Board + Every Participant Celebration + Official Awards */}
          <div className="p-4 sm:p-5 bg-amber-50/70 border-2 border-amber-300 rounded-2xl space-y-3 text-vibrant-dark">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[11px] font-black uppercase tracking-wider text-amber-900 block">
                  🏅 Batch Toppers — Speed with Accuracy (10 Dec 2026)
                </span>
                <span className="text-[11px] font-semibold text-slate-600 block">
                  Recognising top achievers in their respective exam level across the entire AVAS franchise.
                </span>
              </div>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white border border-amber-300 text-slate-700">
                Abacus: 7 Levels (1st) • 3 (2nd) • 3 (3rd) | Vedic: 1 Level (1st &amp; 2nd)
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              {/* 1st Batch Toppers */}
              <div className="bg-white border-2 border-emerald-600/40 rounded-2xl p-3 space-y-2">
                <div className="flex items-center justify-between gap-2 border-b border-emerald-100 pb-1.5">
                  <span className="text-xs font-black text-emerald-900">🥇 1st Batch Toppers</span>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900">
                    {batchToppers1st.length} Students
                  </span>
                </div>
                <ul className="space-y-1">
                  {batchToppers1st.map((tEntry) => (
                    <li key={tEntry.ref} className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-bold text-slate-800 truncate">{tEntry.name}</span>
                      <span className="shrink-0 font-black text-[10px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                        {tEntry.track === "Vedic Maths" ? "Vedic" : "Abacus"} • {tEntry.level}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 2nd Batch Toppers */}
              <div className="bg-white border-2 border-sky-600/40 rounded-2xl p-3 space-y-2">
                <div className="flex items-center justify-between gap-2 border-b border-sky-100 pb-1.5">
                  <span className="text-xs font-black text-sky-900">🥈 2nd Batch Toppers</span>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-sky-100 text-sky-900">
                    {batchToppers2nd.length} Students
                  </span>
                </div>
                <ul className="space-y-1">
                  {batchToppers2nd.map((tEntry) => (
                    <li key={tEntry.ref} className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-bold text-slate-800 truncate">{tEntry.name}</span>
                      <span className="shrink-0 font-black text-[10px] px-1.5 py-0.5 rounded bg-sky-50 text-sky-800 border border-sky-200">
                        {tEntry.track === "Vedic Maths" ? "Vedic" : "Abacus"} • {tEntry.level}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 3rd Batch Toppers */}
              <div className="bg-white border-2 border-orange-500/40 rounded-2xl p-3 space-y-2">
                <div className="flex items-center justify-between gap-2 border-b border-orange-100 pb-1.5">
                  <span className="text-xs font-black text-orange-900">🥉 3rd Batch Toppers</span>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-orange-100 text-orange-900">
                    {batchToppers3rd.length} Students
                  </span>
                </div>
                <ul className="space-y-1">
                  {batchToppers3rd.map((tEntry) => (
                    <li key={tEntry.ref} className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-bold text-slate-800 truncate">{tEntry.name}</span>
                      <span className="shrink-0 font-black text-[10px] px-1.5 py-0.5 rounded bg-orange-50 text-orange-800 border border-orange-200">
                        {tEntry.track === "Vedic Maths" ? "Vedic" : "Abacus"} • {tEntry.level}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Every Participant Is a Champion Celebration Strip */}
            <div className="bg-white/90 border border-amber-300 rounded-xl px-3.5 py-2.5 text-center text-xs text-slate-800 leading-relaxed">
              <span className="font-black text-amber-900">✨ Every Participant Is a Champion: </span>
              <span className="font-semibold">
                Heartiest congratulations to all <strong>56 AAA learners</strong> — stepping onto the National stage and beating your own previous personal best is the true victory!
              </span>
            </div>

            {/* Official AVAS / IIVA Awards & Recognition Strip */}
            <div className="pt-2 border-t border-amber-200/80 space-y-2">
              <div className="text-[11px] font-black uppercase tracking-wider text-amber-900">
                🎖️ Official AVAS / IIVA Awards &amp; Recognition
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-1">
                  <div className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                    <span aria-hidden="true">📜</span>
                    <span>Participation Certificate</span>
                  </div>
                  <p className="text-[11px] font-semibold text-slate-600 leading-relaxed">
                    All 56 participants receive a <strong>National Level Participation Certificate</strong> in hard copy.
                  </p>
                </div>

                <div className="bg-white border border-teal-200 rounded-xl p-3 space-y-1">
                  <div className="text-xs font-black text-teal-900 flex items-center gap-1.5">
                    <span aria-hidden="true">🏅</span>
                    <span>Franchise Batch Toppers</span>
                  </div>
                  <p className="text-[11px] font-semibold text-slate-600 leading-relaxed">
                    <strong>Trophies / Medals</strong> &amp; <strong>Merit Certificates</strong> for respective level toppers across the franchise.
                  </p>
                </div>

                <div className="bg-gradient-to-br from-amber-50 to-white border border-amber-400 rounded-xl p-3 space-y-1">
                  <div className="text-xs font-black text-amber-900 flex items-center gap-1.5">
                    <span aria-hidden="true">🏆</span>
                    <span>National Champions</span>
                  </div>
                  <p className="text-[11px] font-semibold text-slate-700 leading-relaxed">
                    <strong>₹3,100 Cash Prize</strong> per applicable category + special felicitation on <strong>22 Dec 2026</strong> in the presence of eminent dignitaries.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {disclosureState === "declared_consent_restricted" && (
            <div className="p-5 sm:p-6 bg-[#FFF9E6] border-2 border-dashed border-vibrant-dark/35 rounded-2xl text-center space-y-2">
              <h3 className="font-display font-black text-base md:text-lg text-vibrant-dark">
                {t("nlc2026DeclaredConsentRestrictedTitle")}
              </h3>
              <p className="text-xs md:text-sm text-gray-700 font-medium max-w-2xl mx-auto leading-relaxed">
                {t("nlc2026DeclaredConsentRestrictedDesc")}
              </p>
            </div>
          )}

          {disclosureState === "declared_zero_awards" && (
            <div className="p-5 sm:p-6 bg-[#FFF9E6] border-2 border-dashed border-vibrant-dark/35 rounded-2xl text-center space-y-2">
              <h3 className="font-display font-black text-base md:text-lg text-vibrant-dark">
                {t("nlc2026DeclaredZeroAwardsTitle")}
              </h3>
              <p className="text-xs md:text-sm text-gray-700 font-medium max-w-2xl mx-auto leading-relaxed">
                {t("nlc2026DeclaredZeroAwardsDesc")}
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="p-5 sm:p-6 bg-[#FFF9E6] border-2 border-dashed border-vibrant-dark/35 rounded-2xl text-center space-y-2">
          <h3 className="font-display font-black text-base md:text-lg text-vibrant-dark">
            {t("nlc2026EmptyTitle")}
          </h3>
          <p className="text-xs md:text-sm text-gray-700 font-medium max-w-2xl mx-auto leading-relaxed">
            {t("nlc2026EmptyDesc")}
          </p>
        </div>
      )}

      {/* Shared Reusable Student Video Testimonial Modal */}
      <ChampionVideoModal
        winner={activeVideoWinner}
        onClose={() => setActiveVideoWinner(null)}
      />
    </div>
  );
}
