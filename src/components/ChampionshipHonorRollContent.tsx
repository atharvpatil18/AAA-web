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

import React, { useState } from "react";
import {
  NATIONAL_CHAMPIONSHIP_2026,
  getChampionshipDisclosureState,
  getPublishableChampionshipWinners,
} from "../data/championship2026Data";
import { useLanguage } from "../lib/LanguageContext";

interface ChampionshipHonorRollContentProps {
  /** Use compact 2-col winner grid inside modals vs 3-col on Showcase */
  layout?: "modal" | "page";
}

export default function ChampionshipHonorRollContent({
  layout = "page",
}: ChampionshipHonorRollContentProps) {
  const { t } = useLanguage();
  const [showAllCohort, setShowAllCohort] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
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

  const winnersMetricValue = isDeclared
    ? NATIONAL_CHAMPIONSHIP_2026.reconciliation.awardWinnersCount
    : t("nlc2026WinnersAwaited");

  const cohortEntries = NATIONAL_CHAMPIONSHIP_2026.cohortResults || [];
  const filteredCohort = searchQuery.trim()
    ? cohortEntries.filter((entry) => {
        const q = searchQuery.trim().toLowerCase();
        return (
          entry.name.toLowerCase().includes(q) ||
          entry.level.toLowerCase().includes(q) ||
          entry.track.toLowerCase().includes(q)
        );
      })
    : cohortEntries;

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
                    National Champions <strong>Arnav Nitin Patil</strong> and <strong>Manasvi Yogesh Bagul</strong> will be honoured at IIT Delhi.
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-amber-200/80 space-y-2">
                <div className="text-[11px] font-black uppercase tracking-wider text-amber-900">
                  🎯 Cohort Accuracy Highlights (56 Exam Entries)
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

              <div className="pt-2 border-t border-amber-200/80 flex items-start gap-2 text-xs text-slate-700 font-semibold">
                <span aria-hidden="true">📅</span>
                <span>
                  <strong className="text-vibrant-dark">Batch Toppers (Speed with Accuracy):</strong> Level-wise list will be shared by AVAS on <strong>10 December 2026</strong>.
                </span>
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
                    className="p-4 bg-white border-2 border-vibrant-dark rounded-2xl shadow-[3px_3px_0_0_#1A2E35] space-y-2"
                  >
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
            <div className="pt-2 space-y-3">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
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
                <div className="border-2 border-vibrant-dark rounded-2xl overflow-hidden bg-white">
                  <div className="overflow-x-auto max-h-96 overflow-y-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead className="bg-slate-900 text-white sticky top-0 z-10">
                        <tr>
                          <th className="py-2.5 px-3 font-black">#</th>
                          <th className="py-2.5 px-3 font-black">Student Name</th>
                          <th className="py-2.5 px-3 font-black">Track</th>
                          <th className="py-2.5 px-3 font-black">Level</th>
                          <th className="py-2.5 px-3 font-black">Marks</th>
                          <th className="py-2.5 px-3 font-black">Timing</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {filteredCohort.map((row) => (
                          <tr
                            key={row.ref}
                            className={row.isChampion ? "bg-amber-50/90 font-bold" : "hover:bg-slate-50"}
                          >
                            <td className="py-2 px-3 font-black text-vibrant-dark tabular-nums">{row.sr}</td>
                            <td className="py-2 px-3 font-bold text-vibrant-dark">
                              {row.name}
                              {row.isChampion && (
                                <span className="ml-2 inline-block text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-vibrant-gold text-vibrant-dark border border-vibrant-dark">
                                  National Champion
                                </span>
                              )}
                            </td>
                            <td className="py-2 px-3 text-gray-700 font-semibold">{row.track}</td>
                            <td className="py-2 px-3 font-black text-teal-800">{row.level}</td>
                            <td className="py-2 px-3 font-black text-vibrant-orange tabular-nums">{row.marks}</td>
                            <td className="py-2 px-3 text-gray-600 font-semibold tabular-nums">{row.timing}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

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
    </div>
  );
}
