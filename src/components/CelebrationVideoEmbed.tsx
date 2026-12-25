/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Reusable click-to-load Google Drive video facade.
 * Loads zero iframe bytes until the visitor clicks "Play Video",
 * protecting Core Web Vitals (LCP/INP) on mobile and desktop.
 * Includes an accessible fallback link to open directly in Google Drive
 * and an optional expandable summary/transcript for WCAG 2.1 AA compliance.
 */

import React, { useState } from "react";
import { Play, ExternalLink, FileText, ChevronDown, ChevronUp, ShieldCheck, Share2, Copy, Check, MessageSquare } from "lucide-react";

export interface CelebrationCollageImage {
  src: string;
  alt: string;
  caption?: string;
}

export interface CelebrationVideoEmbedProps {
  localVideoUrl?: string;
  driveFileId: string;
  driveViewUrl: string;
  title: string;
  subtitle?: string;
  posterUrl?: string;
  posterAlt?: string;
  collageImages?: CelebrationCollageImage[];
  transcript?: string;
  consentNote?: string;
  shareUrl?: string;
  shareTitle?: string;
  shareCaption?: string;
  onPlay?: () => void;
  compact?: boolean;
}

const DEFAULT_SHARE_URL = "https://arnavabacusacademy-web.vercel.app/blog/wakad-to-iit-delhi-national-champions-2026";
const DEFAULT_SHARE_TITLE = "From Wakad to IIT Delhi — Arnav Abacus Academy";
const DEFAULT_SHARE_CAPTION =
  "🏆 From Wakad to IIT Delhi — One Dream, Endless Pride!\n\n4 Championship Awards for Arnav Nitin Patil (₹10,400) • National Champion Manasvi Yogesh Bagul (₹3,100) • 3 Recognitions for Founder Neha Patil • 15 Batch Toppers across India!\n\nGraced by Chief Guest Dr Kiran Bedi, IPS (Retd.) at Dogra Hall, IIT Delhi.\n\nWatch the celebration video & read the full story:";

export default function CelebrationVideoEmbed({
  localVideoUrl,
  driveFileId,
  driveViewUrl,
  title,
  subtitle,
  posterUrl = "/images/iit-delhi-2026/neha-manasvi-arnav-v2.jpg",
  posterAlt = "Arnav Abacus Academy IIT Delhi National Mathematics Day 2026 Celebration",
  collageImages,
  transcript,
  consentNote = "Official event footage shared with verified parent consent for public website display.",
  shareUrl = DEFAULT_SHARE_URL,
  shareTitle = DEFAULT_SHARE_TITLE,
  shareCaption = DEFAULT_SHARE_CAPTION,
  onPlay,
  compact = false,
}: CelebrationVideoEmbedProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCaption, setCopiedCaption] = useState(false);

  const embedUrl = `https://drive.google.com/file/d/${encodeURIComponent(driveFileId)}/preview`;
  const fullShareText = `${shareCaption}\n${shareUrl}`;
  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(fullShareText)}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch (err) {
      console.error("Failed to copy link:", err);
    }
  };

  const handleCopyCaptionAndLink = async () => {
    try {
      await navigator.clipboard.writeText(fullShareText);
      setCopiedCaption(true);
      setTimeout(() => setCopiedCaption(false), 2500);
    } catch (err) {
      console.error("Failed to copy caption:", err);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareCaption,
          url: shareUrl,
        });
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          handleCopyCaptionAndLink();
        }
      }
    } else {
      handleCopyCaptionAndLink();
    }
  };

  const handlePlayClick = () => {
    setIsLoaded(true);
    onPlay?.();
  };

  return (
    <div className={`bg-white rounded-3xl border-4 border-vibrant-dark shadow-[6px_6px_0_0_#1A2E35] overflow-hidden ${compact ? "" : "my-2"}`}>
      {/* Top Bar */}
      <div className="bg-slate-900 text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <span className="text-[10px] font-black uppercase tracking-wider text-vibrant-gold block">
            🎬 Celebration Video
          </span>
          <h3 className="font-display font-black text-sm sm:text-base text-white leading-snug">
            {title}
          </h3>
          {subtitle && (
            <p className="text-[11px] text-slate-300 font-medium mt-0.5">{subtitle}</p>
          )}
        </div>
        <a
          href={driveViewUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-300 hover:text-amber-200 underline underline-offset-2 shrink-0"
        >
          <span>Open in Drive</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Responsive 16:9 Facade / Iframe */}
      <div className="relative w-full aspect-video bg-slate-950">
        {!isLoaded ? (
          <button
            type="button"
            onClick={handlePlayClick}
            aria-label={`Play video: ${title}`}
            className="group relative w-full h-full flex items-center justify-center overflow-hidden cursor-pointer focus:outline-none focus:ring-4 focus:ring-vibrant-gold"
          >
            {collageImages && collageImages.length >= 4 ? (
              <div className="absolute inset-0 grid grid-cols-2 sm:grid-cols-4 gap-1 bg-slate-950 p-1">
                {collageImages.slice(0, 4).map((img, idx) => (
                  <div key={idx} className="relative overflow-hidden rounded-md bg-slate-900">
                    <img
                      src={img.src}
                      alt={img.alt}
                      className="w-full h-full object-cover object-top opacity-85 group-hover:scale-105 group-hover:opacity-75 transition-all duration-300"
                      loading="lazy"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <img
                src={posterUrl}
                alt={posterAlt}
                className="absolute inset-0 w-full h-full object-cover object-top opacity-75 group-hover:scale-105 group-hover:opacity-65 transition-all duration-300"
                loading="lazy"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-slate-950/25" />

            <div className="relative z-10 flex flex-col items-center gap-3 px-4 text-center">
              <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-vibrant-orange border-4 border-white text-white flex items-center justify-center shadow-2xl group-hover:scale-110 group-hover:bg-amber-500 transition-all">
                <Play className="w-7 h-7 sm:w-9 sm:h-9 fill-white ml-1" />
              </span>
              <span className="inline-flex items-center gap-2 bg-slate-900/90 backdrop-blur-xs text-white text-xs sm:text-sm font-black uppercase tracking-wider px-5 py-2 rounded-full border border-vibrant-gold/60 shadow-lg">
                Watch Celebration Video
              </span>
              <span className="text-[11px] font-semibold text-slate-200 max-w-md">
                Tap to load video player • IIT Delhi, 22 December 2026
              </span>
            </div>
          </button>
        ) : localVideoUrl ? (
          <video
            src={localVideoUrl}
            poster={posterUrl}
            controls
            autoPlay
            playsInline
            preload="metadata"
            aria-label={title}
            className="w-full h-full object-contain bg-black"
          >
            Your browser does not support HTML5 video.{" "}
            <a href={driveViewUrl} target="_blank" rel="noopener noreferrer" className="underline text-amber-300">
              Watch on Google Drive
            </a>
            .
          </video>
        ) : (
          <iframe
            src={embedUrl}
            title={title}
            allow="autoplay; fullscreen"
            allowFullScreen
            loading="lazy"
            className="w-full h-full border-0"
          />
        )}
      </div>

      {/* Share Bar with Trending Hook & WhatsApp 1-Tap Share */}
      <div className="p-4 bg-gradient-to-r from-[#FFF9E6] via-[#FFFDF9] to-[#E0FAF5] border-t-2 border-vibrant-dark/15 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <p className="text-xs font-black text-vibrant-dark leading-snug">
            🎉 <span className="text-vibrant-orange">From Wakad to IIT Delhi — One Dream, Endless Pride!</span>{" "}
            <span className="font-semibold text-slate-600">Share this proud moment with family &amp; school groups:</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={whatsappShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#25D366] hover:bg-[#1fb858] text-white font-black text-xs border-2 border-vibrant-dark shadow-[2px_2px_0_0_#1A2E35] active:translate-y-0.5 active:shadow-none transition-all"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Share on WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={handleCopyCaptionAndLink}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-vibrant-gold hover:bg-amber-300 text-vibrant-dark font-black text-xs border-2 border-vibrant-dark shadow-[2px_2px_0_0_#1A2E35] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
          >
            {copiedCaption ? <Check className="w-3.5 h-3.5 text-emerald-800" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedCaption ? "Copied Caption + Link!" : "Copy Caption + Link"}</span>
          </button>
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-vibrant-cream text-vibrant-dark font-black text-xs border-2 border-vibrant-dark shadow-[2px_2px_0_0_#1A2E35] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedLink ? "Link Copied!" : "Copy Link"}</span>
          </button>
          <button
            type="button"
            onClick={handleNativeShare}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs border-2 border-vibrant-dark shadow-[2px_2px_0_0_#1A2E35] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5 text-vibrant-gold" />
            <span>Share</span>
          </button>
        </div>
      </div>

      {/* Footer: Fallback + Consent Note + Accessible Transcript */}
      <div className="p-4 bg-[#FFFDF9] border-t-2 border-vibrant-dark/15 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-slate-600 font-semibold">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            <span>{consentNote}</span>
          </span>
          <a
            href={driveViewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-bold text-vibrant-orange hover:underline shrink-0"
          >
            <span>Having trouble playing? Open on Google Drive</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        {transcript && (
          <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
            <button
              type="button"
              onClick={() => setShowTranscript((prev) => !prev)}
              aria-expanded={showTranscript}
              className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-black text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-teal-700" />
                <span>{showTranscript ? "Hide Video Summary" : "Read Video Highlights & Summary"}</span>
              </span>
              {showTranscript ? (
                <ChevronUp className="w-4 h-4 text-slate-500" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-500" />
              )}
            </button>
            {showTranscript && (
              <p className="px-3.5 pb-3.5 pt-1 text-xs text-slate-700 font-medium leading-relaxed border-t border-slate-200">
                {transcript}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
