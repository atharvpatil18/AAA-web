/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Reusable, consent-gated portrait video testimonial modal.
 * Shared across Home, Showcase, and News & Events with a single player implementation.
 * Uses preload="none" and no autoplay so zero video bytes download prior to user interaction.
 */

import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { X, ArrowRight, FileText, ChevronDown, ChevronUp, ShieldCheck } from "lucide-react";
import { ChampionshipWinner } from "../data/championship2026Data";

interface ChampionVideoModalProps {
  winner: ChampionshipWinner | null;
  onClose: () => void;
}

export default function ChampionVideoModal({ winner, onClose }: ChampionVideoModalProps) {
  const [showTranscript, setShowTranscript] = useState(false);

  useEffect(() => {
    setShowTranscript(false);
    if (!winner) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [winner, onClose]);

  if (
    !winner ||
    !winner.videoUrl ||
    !winner.publicDisplayApproved ||
    !winner.parentConsentVerified
  ) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="champion-video-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white border-2 border-vibrant-dark rounded-3xl shadow-[6px_6px_0_0_#1A2E35] overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-slate-900 text-white px-4 py-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-wider text-vibrant-gold">
              {winner.awardTitle}
            </p>
            <h4
              id="champion-video-modal-title"
              className="font-display font-black text-sm sm:text-base truncate"
            >
              {winner.displayName} — Student Testimonial
            </h4>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close student video testimonial"
            className="p-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-white border border-slate-600 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto p-4 space-y-3">
          {/* Responsive 9:16 Portrait Video Player — no autoplay, preload="none" */}
          <div className="flex justify-center">
            <div className="inline-block max-w-full rounded-2xl overflow-hidden border-2 border-vibrant-dark shadow-md">
              <video
                src={winner.videoUrl}
                controls
                playsInline
                preload="none"
                aria-label={`${winner.displayName} student testimonial video`}
                className="block w-auto h-auto max-w-full max-h-[58vh] mx-auto"
              />
            </div>
          </div>

          {winner.videoQuote && (
            <blockquote className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 italic leading-relaxed">
              &ldquo;{winner.videoQuote}&rdquo;
            </blockquote>
          )}

          {winner.videoTakeaway && (
            <div className="p-3 bg-teal-50/80 border border-teal-200 rounded-xl text-xs text-slate-800 leading-relaxed">
              <span className="font-black text-teal-900 block mb-0.5">
                Key Takeaway for Parents:
              </span>
              <span className="font-semibold">{winner.videoTakeaway}</span>
            </div>
          )}

          {/* Accessible Transcript / Captions Toggle */}
          {winner.videoTranscript && (
            <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
              <button
                type="button"
                onClick={() => setShowTranscript((prev) => !prev)}
                aria-expanded={showTranscript}
                className="w-full px-3 py-2 flex items-center justify-between text-xs font-black text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-teal-700" />
                  <span>{showTranscript ? "Hide Video Transcript" : "Read Video Transcript"}</span>
                </span>
                {showTranscript ? (
                  <ChevronUp className="w-4 h-4 text-slate-500" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-500" />
                )}
              </button>
              {showTranscript && (
                <p className="px-3 pb-3 pt-1 text-xs text-slate-700 font-medium leading-relaxed border-t border-slate-200">
                  {winner.videoTranscript}
                </p>
              )}
            </div>
          )}

          {winner.videoConsentNote && (
            <p className="text-[11px] font-bold text-gray-500 flex items-center justify-center gap-1.5 text-center">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              <span>{winner.videoConsentNote}</span>
            </p>
          )}

          {/* Contextual Admission Conversion CTA */}
          <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2.5">
            <span className="text-[11px] font-bold text-slate-600 text-center sm:text-left">
              Want to build this confidence for your child?
            </span>
            <Link
              to="/contact"
              onClick={onClose}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-vibrant-orange hover:bg-orange-600 text-white text-xs font-black uppercase tracking-wider border-2 border-vibrant-dark shadow-[2px_2px_0_0_#1A2E35] transition-all shrink-0"
            >
              <span>Book Free Assessment</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
