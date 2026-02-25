"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Copy, Check } from "lucide-react";
import { useState } from "react";

interface ShareSheetProps {
  previewUrl: string;
  open: boolean;
  onClose: () => void;
}

export function ShareSheet({ previewUrl, open, onClose }: ShareSheetProps) {
  const [copied, setCopied] = useState(false);

  const shareUrl = typeof window !== "undefined" ? window.location.href : "";
  const shareText = "I turned my face into an action figure with @actionfigurebox 🔥 Link in bio";

  const copy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareNative = () => {
    if (navigator.share) {
      navigator.share({ title: "My Action Figure Box", url: shareUrl, text: shareText });
    }
  };

  const platforms = [
    {
      name: "TikTok",
      emoji: "📱",
      hint: "Download HD → upload to TikTok with @actionfigurebox",
    },
    {
      name: "Instagram",
      emoji: "📸",
      hint: "Download HD → add to Stories or Reels",
    },
    {
      name: "Twitter/X",
      emoji: "🐦",
      hint: "Tweet the square format for max engagement",
    },
  ];

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/70"
          />
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 350, damping: 32 }}
            className="fixed bottom-0 inset-x-0 z-50 bg-base-card border-t border-white/10 rounded-t-3xl p-6 pb-8 space-y-5 safe-area-bottom"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-white text-lg">Share</h3>
              <button
                onClick={onClose}
                className="p-2 rounded-full bg-white/[0.06] text-white/60 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Native share if available */}
            {typeof navigator !== "undefined" && "share" in navigator && (
              <button
                onClick={shareNative}
                className="w-full py-3 rounded-xl bg-amber-DEFAULT text-black font-bold text-sm"
              >
                Share via…
              </button>
            )}

            {/* Platform hints */}
            <div className="space-y-2">
              {platforms.map((p) => (
                <div
                  key={p.name}
                  className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.04] border border-white/[0.06]"
                >
                  <span className="text-xl">{p.emoji}</span>
                  <div>
                    <p className="text-sm font-medium text-white">{p.name}</p>
                    <p className="text-xs text-white/40 mt-0.5">{p.hint}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Copy link */}
            <button
              onClick={copy}
              className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-white/[0.06] border border-white/10 text-white/70 text-sm hover:bg-white/10 transition-colors"
            >
              {copied ? (
                <><Check className="w-4 h-4 text-green-400" /> Link copied!</>
              ) : (
                <><Copy className="w-4 h-4" /> Copy link</>
              )}
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
