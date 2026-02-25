"use client";

import { motion } from "framer-motion";
import { Download, Share2, Lock, Star, ZoomIn } from "lucide-react";
import { useState } from "react";
import { PRICE_AMOUNT, CURRENCY } from "@/lib/stripe";
import { formatPrice } from "@/lib/utils";

interface PreviewCardProps {
  previewUrl: string;
  score?: number;
  isPaid: boolean;
  hdUrl?: string;
  onUnlock: () => void;
  onShare: () => void;
  isCheckingOut?: boolean;
}

export function PreviewCard({
  previewUrl,
  score,
  isPaid,
  hdUrl,
  onUnlock,
  onShare,
  isCheckingOut,
}: PreviewCardProps) {
  const [zoomed, setZoomed] = useState(false);

  const price = formatPrice(
    parseInt(process.env.NEXT_PUBLIC_PRICE_CENTS ?? "699", 10)
  );

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 280, damping: 24 }}
      className="w-full max-w-sm mx-auto"
    >
      {/* Image */}
      <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-card group">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={previewUrl}
          alt="Your action figure preview"
          className="w-full aspect-[3/4] object-cover"
        />

        {/* Watermark overlay */}
        {!isPaid && (
          <div className="absolute inset-0 watermark-overlay pointer-events-none" />
        )}

        {/* Score badge */}
        {score != null && score >= 0 && (
          <div className="absolute top-3 left-3">
            <div className="flex items-center gap-1 bg-black/70 backdrop-blur-sm rounded-full px-2.5 py-1 text-xs border border-white/10">
              <Star className="w-3 h-3 text-amber-DEFAULT fill-amber-DEFAULT" />
              <span className="text-white font-medium">{score}/60</span>
            </div>
          </div>
        )}

        {/* Zoom button */}
        <button
          onClick={() => setZoomed(true)}
          className="absolute top-3 right-3 p-2 rounded-full bg-black/70 backdrop-blur-sm border border-white/10 text-white opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <ZoomIn className="w-4 h-4" />
        </button>

        {/* Watermark notice */}
        {!isPaid && (
          <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent p-4">
            <div className="flex items-center gap-2 justify-center text-xs text-white/60">
              <Lock className="w-3.5 h-3.5" />
              <span>Watermarked preview · Unlock HD below</span>
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="mt-4 space-y-3">
        {isPaid && hdUrl ? (
          <>
            <a
              href={hdUrl}
              download="action-figure-box.jpg"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-3.5 rounded-xl bg-green-500 hover:bg-green-400 text-black font-bold text-sm transition-colors"
            >
              <Download className="w-4 h-4" />
              Download HD (no watermark)
            </a>
            <button
              onClick={onShare}
              className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.10] border border-white/10 text-white/80 text-sm transition-colors"
            >
              <Share2 className="w-4 h-4" />
              Share to TikTok / IG
            </button>
          </>
        ) : (
          <>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onUnlock}
              disabled={isCheckingOut}
              className="relative overflow-hidden flex items-center justify-center gap-2 w-full py-4 rounded-xl font-display font-bold text-base text-black transition-all disabled:opacity-70"
              style={{
                background: "linear-gradient(135deg, #F59E0B 0%, #EF4444 100%)",
                boxShadow: "0 0 40px rgba(245,158,11,0.40)",
              }}
            >
              {/* Shimmer */}
              <span
                className="absolute inset-0 shimmer-bg"
                style={{
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.15) 50%, transparent 100%)",
                  backgroundSize: "200% 100%",
                  animation: "shimmer 2.5s linear infinite",
                }}
              />
              <Lock className="w-4 h-4 relative z-10" />
              <span className="relative z-10">
                {isCheckingOut ? "Opening checkout…" : `Unlock HD · ${price}`}
              </span>
            </motion.button>

            <button
              onClick={onShare}
              className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.07] border border-white/8 text-white/50 text-sm transition-colors"
            >
              <Share2 className="w-4 h-4" />
              Share preview
            </button>

            <p className="text-center text-xs text-white/30">
              One-time payment · Instant download · No subscription
            </p>
          </>
        )}
      </div>

      {/* Zoom modal */}
      {zoomed && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => setZoomed(false)}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 cursor-zoom-out"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt="Full preview"
            className="max-w-full max-h-full rounded-2xl"
          />
        </motion.div>
      )}
    </motion.div>
  );
}
