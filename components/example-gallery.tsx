"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

const EXAMPLES = [
  {
    id: 1,
    before: "/figures/example-before-1.jpg",
    after: "/figures/example-after-1.jpg",
    name: "Alex Chen",
    role: "Founder Edition",
    tagline: "Ship It. Build It. Own It.",
  },
  {
    id: 2,
    before: "/figures/example-before-2.jpg",
    after: "/figures/example-after-2.jpg",
    name: "Jordan Lee",
    role: "Developer",
    tagline: "Commit. Push. Deploy.",
  },
  {
    id: 3,
    before: "/figures/example-before-1.jpg",
    after: "/figures/example-after-3.jpg",
    name: "Sam Rivera",
    role: "Creative Director",
    tagline: "Design. Inspire. Captivate.",
  },
];

export function ExampleGallery() {
  const [idx, setIdx] = useState(0);
  const [mode, setMode] = useState<"after" | "before">("after");

  const example = EXAMPLES[idx];

  return (
    <div className="w-full space-y-6">
      <div className="text-center">
        <h2 className="font-display font-bold text-2xl text-white">
          See what&apos;s possible
        </h2>
        <p className="text-white/50 mt-1 text-sm">
          Real results from real selfies
        </p>
      </div>

      {/* Card */}
      <div className="relative max-w-xs mx-auto">
        <div className="rounded-2xl overflow-hidden border border-white/10 shadow-card aspect-[3/4] bg-base-muted">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${idx}-${mode}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="w-full h-full"
            >
              {/* Placeholder if images don't exist yet */}
              <div className="w-full h-full flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-base-muted to-base">
                <div className="text-5xl">
                  {mode === "after" ? "📦" : "🤳"}
                </div>
                <div className="text-center px-4">
                  <p className="font-display font-bold text-white text-lg">
                    {mode === "after" ? example.name : "Selfie"}
                  </p>
                  {mode === "after" && (
                    <>
                      <p className="text-amber-DEFAULT text-sm mt-1">{example.role}</p>
                      <p className="text-white/40 text-xs mt-0.5 italic">
                        &ldquo;{example.tagline}&rdquo;
                      </p>
                    </>
                  )}
                </div>
                {mode === "after" && (
                  <div className="text-xs text-white/20 border border-white/10 rounded px-2 py-1">
                    ACTION FIGURE BOX · COLLECTOR SERIES
                  </div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation */}
        <button
          onClick={() => setIdx((i) => (i - 1 + EXAMPLES.length) % EXAMPLES.length)}
          className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/70 border border-white/10 text-white hover:bg-white/10 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          onClick={() => setIdx((i) => (i + 1) % EXAMPLES.length)}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/70 border border-white/10 text-white hover:bg-white/10 transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Before/After toggle */}
      <div className="flex justify-center">
        <div className="flex bg-white/[0.05] border border-white/10 rounded-full p-1 gap-1">
          {(["after", "before"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                mode === m
                  ? "bg-amber-DEFAULT text-black"
                  : "text-white/50 hover:text-white"
              }`}
            >
              {m === "after" ? "✨ After" : "📸 Before"}
            </button>
          ))}
        </div>
      </div>

      {/* Dots */}
      <div className="flex justify-center gap-2">
        {EXAMPLES.map((_, i) => (
          <button
            key={i}
            onClick={() => setIdx(i)}
            className={`w-1.5 h-1.5 rounded-full transition-all ${
              i === idx ? "bg-amber-DEFAULT w-4" : "bg-white/20"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
