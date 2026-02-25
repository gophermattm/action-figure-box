"use client";

import { motion } from "framer-motion";
import { Check, Zap } from "lucide-react";
import { TrustBadges } from "./trust-badges";

const FEATURES = [
  "Full-resolution HD download (1024×1366px+)",
  "Zero watermarks",
  "9:16 story format for TikTok & IG",
  "Square 1:1 format for Twitter/X",
  "Instant delivery",
  "Print-ready file",
];

interface PricingSectionProps {
  onGenerate: () => void;
  hasPreview: boolean;
}

export function PricingSection({ onGenerate, hasPreview }: PricingSectionProps) {
  return (
    <section className="w-full space-y-5">
      <div className="text-center space-y-2">
        <h2 className="font-display font-bold text-2xl text-white">
          One price. Everything included.
        </h2>
        <p className="text-white/50 text-sm">
          No subscription. No hidden fees. One action figure, forever.
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="glass-card p-5 space-y-5"
        style={{
          boxShadow: "0 0 60px rgba(245,158,11,0.08), 0 1px 1px rgba(0,0,0,0.6)",
        }}
      >
        {/* Price */}
        <div className="text-center space-y-1">
          <div className="inline-flex items-baseline gap-1">
            <span className="text-4xl font-display font-bold text-white">$6.99</span>
            <span className="text-white/40 text-sm line-through ml-2">$14.99</span>
          </div>
          <div className="flex justify-center">
            <span className="text-xs bg-amber-DEFAULT/15 text-amber-DEFAULT border border-amber-DEFAULT/25 rounded-full px-3 py-0.5">
              Launch pricing · Limited time
            </span>
          </div>
        </div>

        {/* Features */}
        <ul className="space-y-2.5">
          {FEATURES.map((f) => (
            <li key={f} className="flex items-center gap-2.5 text-sm text-white/75">
              <Check className="w-4 h-4 text-green-400 shrink-0" />
              {f}
            </li>
          ))}
        </ul>

        {/* CTA */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onGenerate}
          className="relative overflow-hidden w-full py-4 rounded-xl font-display font-bold text-base text-black"
          style={{
            background: "linear-gradient(135deg, #F59E0B 0%, #EF4444 100%)",
            boxShadow: "0 0 40px rgba(245,158,11,0.35)",
          }}
        >
          <span
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.12) 50%, transparent 100%)",
              backgroundSize: "200% 100%",
              animation: "shimmer 2.5s linear infinite",
            }}
          />
          <span className="relative z-10 flex items-center justify-center gap-2">
            <Zap className="w-4 h-4" />
            {hasPreview ? "Unlock My HD Figure →" : "Generate My Figure →"}
          </span>
        </motion.button>
      </motion.div>

      <TrustBadges />

      {/* Print upsell teaser */}
      <div className="glass-card p-4 flex items-start gap-3">
        <span className="text-2xl">🖼️</span>
        <div>
          <p className="text-sm font-semibold text-white">Want a physical print?</p>
          <p className="text-xs text-white/50 mt-0.5">
            After purchase, unlock museum-quality poster + framing options. Ships worldwide.
          </p>
        </div>
      </div>
    </section>
  );
}
