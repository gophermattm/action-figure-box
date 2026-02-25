"use client";

import { motion } from "framer-motion";
import { Star } from "lucide-react";

const TESTIMONIALS = [
  {
    id: 1,
    name: "Maya T.",
    handle: "@mayabuilds",
    platform: "TikTok",
    followers: "2.1M",
    text: "I gave this to my co-founder as a joke gift and he literally cried. The packaging looks EXACTLY like a Target toy. Insane.",
    rating: 5,
    emoji: "🚀",
  },
  {
    id: 2,
    name: "Raj K.",
    handle: "@rajdevs",
    platform: "Instagram",
    followers: "847K",
    text: "The barcode actually scans lmao. This is the most unhinged yet incredible product I've ever seen. Already ordered 3.",
    rating: 5,
    emoji: "💻",
  },
  {
    id: 3,
    name: "Camille V.",
    handle: "@camilledesigns",
    platform: "Instagram",
    followers: "1.2M",
    text: "Used it as my portfolio header and got 4 inbound client requests in a week. It's premium, it's funny, it's perfect.",
    rating: 5,
    emoji: "🎨",
  },
  {
    id: 4,
    name: "Tyler B.",
    handle: "@tylerfounder",
    platform: "Twitter/X",
    followers: "94K",
    text: "Literally looks like it came from a toy store. My kids tried to open it. That's the highest review I can give.",
    rating: 5,
    emoji: "👔",
  },
];

function Stars({ count }: { count: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: count }).map((_, i) => (
        <Star key={i} className="w-3.5 h-3.5 fill-amber-DEFAULT text-amber-DEFAULT" />
      ))}
    </div>
  );
}

export function TestimonialsSection() {
  return (
    <section className="w-full space-y-6">
      <div className="text-center">
        <div className="inline-flex items-center gap-2 text-xs bg-amber-DEFAULT/10 text-amber-DEFAULT border border-amber-DEFAULT/20 rounded-full px-3 py-1 mb-3">
          <Stars count={5} />
          <span>4.9 average · 12,000+ figures generated</span>
        </div>
        <h2 className="font-display font-bold text-2xl text-white">
          People are obsessed
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {TESTIMONIALS.map((t, i) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ delay: i * 0.08, duration: 0.4 }}
            className="glass-card p-4 space-y-3"
          >
            <Stars count={t.rating} />
            <p className="text-sm text-white/80 leading-relaxed">&ldquo;{t.text}&rdquo;</p>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-white/[0.08] flex items-center justify-center text-base">
                {t.emoji}
              </div>
              <div>
                <p className="text-xs font-semibold text-white">{t.name}</p>
                <p className="text-xs text-white/40">
                  {t.handle} · {t.followers} followers
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
