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

import React from "react";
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

  return (
    <div className="space-y-5">
      {/* Verified Cohort Metrics (Participants vs Levels vs Award Winners) */}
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
            <div className="p-4 bg-amber-50 border-2 border-amber-300 rounded-2xl text-xs sm:text-sm font-bold text-vibrant-dark">
              {NATIONAL_CHAMPIONSHIP_2026.felicitationNote}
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
                    <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-vibrant-gold text-vibrant-dark border border-vibrant-dark inline-block">
                      {winner.awardTitle}
                    </span>
                    <h3 className="font-display font-black text-base sm:text-lg text-vibrant-dark">
                      {winner.displayName}
                    </h3>
                    <p className="text-xs font-bold text-gray-600">
                      {winner.track} • {winner.level}
                    </p>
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
