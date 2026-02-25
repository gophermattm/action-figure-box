"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "What do I get when I pay?",
    a: "A full-resolution (1024×1366px minimum) JPEG of your custom action figure blister pack, free of watermarks. Also included: a 9:16 story-format version ready for Instagram/TikTok.",
  },
  {
    q: "Is my selfie stored anywhere?",
    a: "Your selfie is compressed in your browser before uploading. On our servers it's used only to generate your figure, then deleted within 2 hours. We never store or share your photo.",
  },
  {
    q: "How long does generation take?",
    a: "Usually 15–45 seconds. We run an automatic realism check — if the first result looks too AI-ish we regenerate once for free before showing you the preview.",
  },
  {
    q: "Can I use it on merchandise or print?",
    a: "Yes! The HD download includes a print-ready version. We partner with a frame/poster service (prompted after purchase) if you want a physical print.",
  },
  {
    q: "What if I'm not happy with my figure?",
    a: "Try again with a clearer selfie and different lighting. Each generation is unique. If your result is genuinely broken (not just \"not perfect\"), email us and we'll re-run for free.",
  },
  {
    q: "What roles are available?",
    a: "Founder Edition, CEO, Developer, Creative Director, Scientist, Gamer, and Explorer. More coming soon.",
  },
];

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-b border-white/[0.06] last:border-0">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-4 py-4 text-left"
      >
        <span className="text-sm font-medium text-white/80">{q}</span>
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown className="w-4 h-4 text-white/40 shrink-0" />
        </motion.div>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <p className="text-sm text-white/50 pb-4 leading-relaxed">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function FAQSection() {
  return (
    <section className="w-full space-y-4">
      <h2 className="font-display font-bold text-xl text-white text-center">
        Common questions
      </h2>
      <div className="glass-card px-5 py-2">
        {FAQS.map((faq) => (
          <FAQItem key={faq.q} q={faq.q} a={faq.a} />
        ))}
      </div>
    </section>
  );
}
