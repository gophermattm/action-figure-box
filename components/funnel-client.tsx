"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, ChevronDown, Package } from "lucide-react";

import { UploadZone } from "./upload-zone";
import { RoleChips } from "./role-chips";
import { AccessoriesDrawer } from "./accessories-drawer";
import { ProgressIndicator } from "./progress-indicator";
import { PreviewCard } from "./preview-card";
import { ShareSheet } from "./share-sheet";
import { ExampleGallery } from "./example-gallery";
import { TestimonialsSection } from "./testimonials-section";
import { FAQSection } from "./faq-section";
import { PricingSection } from "./pricing-section";
import { DiagnosticsPanel } from "./diagnostics-panel";

import type { JobStatus, StatusResponse } from "@/types";
import { DEFAULT_ROLE_ID } from "@/config/roles";

const POLL_INTERVAL_MS = 2500;

export function FunnelClient({ debug }: { debug: boolean }) {
  // ─── Core state ─────────────────────────────────────────────────────────
  const [imageBase64, setImageBase64] = useState<string>("");
  const [imagePreview, setImagePreview] = useState<string>("");
  const [name, setName] = useState("");
  const [role, setRole] = useState(DEFAULT_ROLE_ID);
  const [accessories, setAccessories] = useState<string[]>([]);
  const [shelfWear, setShelfWear] = useState(false);

  // ─── Job state ───────────────────────────────────────────────────────────
  const [jobId, setJobId] = useState<string | null>(null);
  const [jobStatus, setJobStatus] = useState<JobStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [hdUrl, setHdUrl] = useState<string | null>(null);
  const [score, setScore] = useState<number | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [isPaid, setIsPaid] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const pollRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ─── Sections refs for scroll ────────────────────────────────────────────
  const stepRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  // ─── Detect paid return from Stripe ──────────────────────────────────────
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const returnedJobId = params.get("jobId");
    const paid = params.get("paid");
    if (returnedJobId && paid === "1") {
      setJobId(returnedJobId);
      setIsPaid(true);
      setJobStatus("done");
      // Clean URL
      window.history.replaceState({}, "", "/");
    }
  }, []);

  // ─── Poll job status ──────────────────────────────────────────────────────
  const startPolling = useCallback((id: string) => {
    const poll = async () => {
      try {
        const res = await fetch(`/api/status/${id}`);
        if (!res.ok) {
          if (res.status === 404) {
            setError("Job expired. Please try again.");
            setJobStatus("failed");
            return;
          }
          throw new Error(`Status ${res.status}`);
        }
        const data: StatusResponse = await res.json();

        setJobStatus(data.status);
        setProgress(data.progress);
        setScore(data.score);

        if (data.previewUrl) setPreviewUrl(data.previewUrl);
        if (data.hdUrl) setHdUrl(data.hdUrl);
        if (data.error) setError(data.error);

        if (data.status === "done" || data.status === "failed") {
          // Stop polling
          if (data.status === "done") {
            setTimeout(() => {
              resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            }, 300);
          }
          return;
        }

        // Continue polling
        pollRef.current = setTimeout(poll, POLL_INTERVAL_MS);
      } catch (err) {
        console.error("Poll error:", err);
        pollRef.current = setTimeout(poll, POLL_INTERVAL_MS * 2);
      }
    };
    poll();
  }, []);

  useEffect(() => {
    return () => {
      if (pollRef.current) clearTimeout(pollRef.current);
    };
  }, []);

  // If returning with a paid job, poll for HD URL
  useEffect(() => {
    if (jobId && isPaid) {
      startPolling(jobId);
    }
  }, [jobId, isPaid, startPolling]);

  // ─── Generate ─────────────────────────────────────────────────────────────
  const handleGenerate = useCallback(async () => {
    if (!imageBase64) {
      stepRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    setError(null);
    setPreviewUrl(null);
    setHdUrl(null);
    setScore(undefined);
    setJobStatus("uploading");
    setProgress(5);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64,
          role,
          name: name.trim() || "ACTION STAR",
          accessories,
          shelfWear,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Request failed" }));
        throw new Error(err.error ?? "Generation failed");
      }

      const { jobId: newJobId } = await res.json();
      setJobId(newJobId);
      setJobStatus("generating");
      setProgress(20);
      startPolling(newJobId);
    } catch (err) {
      setJobStatus("failed");
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }, [imageBase64, role, name, accessories, shelfWear, startPolling]);

  // ─── Checkout ─────────────────────────────────────────────────────────────
  const handleUnlock = useCallback(async () => {
    if (!jobId) return;
    setIsCheckingOut(true);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId }),
      });

      const data = await res.json();

      if (data.alreadyPaid && data.hdUrl) {
        setHdUrl(data.hdUrl);
        setIsPaid(true);
        return;
      }

      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }

      throw new Error("No checkout URL returned");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setIsCheckingOut(false);
    }
  }, [jobId]);

  const isGenerating =
    jobStatus === "uploading" ||
    jobStatus === "generating" ||
    jobStatus === "scoring" ||
    jobStatus === "regenerating";

  const hasResult = jobStatus === "done" && previewUrl;

  return (
    <div className="relative min-h-screen">
      {/* ── Hero gradient bg ─────────────────────────────── */}
      <div className="fixed inset-0 pointer-events-none bg-hero-gradient" />

      <div className="relative z-10 flex flex-col items-center px-4 pb-24">
        {/* ── Header ──────────────────────────────────────── */}
        <header className="w-full max-w-lg py-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-amber-DEFAULT/20 border border-amber-DEFAULT/30 flex items-center justify-center">
              <Package className="w-4 h-4 text-amber-DEFAULT" />
            </div>
            <span className="font-display font-bold text-white text-sm tracking-wide">
              ACTION FIGURE BOX
            </span>
          </div>
          <div className="text-xs text-white/30 border border-white/10 rounded-full px-3 py-1">
            Beta
          </div>
        </header>

        {/* ── Hero ────────────────────────────────────────── */}
        <section className="w-full max-w-lg text-center space-y-5 pt-6 pb-12">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-3"
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="inline-flex items-center gap-2 text-xs bg-amber-DEFAULT/10 text-amber-glow border border-amber-DEFAULT/20 rounded-full px-3 py-1.5"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-amber-DEFAULT animate-pulse" />
              As seen on TikTok · 12,000+ figures created
            </motion.div>

            {/* H1 */}
            <h1 className="font-display font-extrabold text-[2.6rem] leading-[1.05] tracking-tight">
              <span className="text-white">Turn your face</span>
              <br />
              <span className="gradient-text">into a real</span>
              <br />
              <span className="text-white">action figure.</span>
            </h1>

            <p className="text-white/60 text-base leading-relaxed max-w-sm mx-auto">
              Upload a selfie. Pick your role. Get a photoreal blister-pack toy
              that looks like it came straight from Target.
            </p>
          </motion.div>

          {/* Social proof strip */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex items-center justify-center gap-3 text-xs text-white/40"
          >
            <div className="flex -space-x-1.5">
              {["🧑‍💻", "👩‍🎨", "🧑‍🚀", "👩‍🔬"].map((e, i) => (
                <div
                  key={i}
                  className="w-6 h-6 rounded-full bg-white/[0.08] border border-white/10 flex items-center justify-center text-xs"
                >
                  {e}
                </div>
              ))}
            </div>
            <span>★★★★★ &ldquo;Looks insane&rdquo; — @mayabuilds · 2.1M views</span>
          </motion.div>

          {/* Scroll hint */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex flex-col items-center gap-1 text-white/20"
          >
            <span className="text-xs">scroll to create yours</span>
            <motion.div animate={{ y: [0, 4, 0] }} transition={{ repeat: Infinity, duration: 1.5 }}>
              <ChevronDown className="w-4 h-4" />
            </motion.div>
          </motion.div>
        </section>

        {/* ── Step 1: Upload ──────────────────────────────── */}
        <section ref={stepRef} className="w-full max-w-lg space-y-5 py-6">
          <StepHeader number={1} title="Drop your selfie" />
          <UploadZone
            onImageReady={(b64, preview) => {
              setImageBase64(b64);
              setImagePreview(preview);
            }}
            preview={imagePreview}
            onClear={() => {
              setImageBase64("");
              setImagePreview("");
            }}
            disabled={isGenerating}
          />
        </section>

        {/* ── Step 2: Name (optional) ─────────────────────── */}
        <AnimatePresence>
          {imageBase64 && (
            <motion.section
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="w-full max-w-lg space-y-4 py-6 overflow-hidden"
            >
              <StepHeader number={2} title="Your name (optional)" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. ALEX CHEN (auto-detected if blank)"
                maxLength={24}
                disabled={isGenerating}
                className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-3.5 text-white text-sm placeholder-white/30 focus:outline-none focus:border-amber-DEFAULT/50 focus:bg-white/[0.06] transition-all disabled:opacity-50"
              />
              <p className="text-xs text-white/30">
                Appears on the blister-pack name label. All caps looks great.
              </p>
            </motion.section>
          )}
        </AnimatePresence>

        {/* ── Step 3: Role ─────────────────────────────────── */}
        <AnimatePresence>
          {imageBase64 && (
            <motion.section
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="w-full max-w-lg space-y-5 py-6 overflow-hidden"
            >
              <StepHeader number={3} title="Pick your role" />
              <RoleChips
                selected={role}
                onChange={(r) => {
                  setRole(r);
                  setAccessories([]); // reset accessories on role change
                }}
                disabled={isGenerating}
              />

              {/* Advanced accessories drawer */}
              <div className="px-1">
                <AccessoriesDrawer
                  roleId={role}
                  accessories={accessories}
                  onChange={setAccessories}
                  disabled={isGenerating}
                />
              </div>

              {/* Shelf wear toggle */}
              <label className="flex items-center gap-3 cursor-pointer group">
                <button
                  role="switch"
                  aria-checked={shelfWear}
                  onClick={() => setShelfWear(!shelfWear)}
                  disabled={isGenerating}
                  className={`relative w-10 h-5.5 rounded-full border transition-all ${
                    shelfWear
                      ? "bg-amber-DEFAULT/30 border-amber-DEFAULT/50"
                      : "bg-white/[0.06] border-white/15"
                  } disabled:opacity-50`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full transition-all ${
                      shelfWear
                        ? "translate-x-4.5 bg-amber-DEFAULT"
                        : "translate-x-0 bg-white/40"
                    }`}
                  />
                </button>
                <div>
                  <p className="text-sm text-white/70 group-hover:text-white transition-colors">
                    Add light shelf wear
                  </p>
                  <p className="text-xs text-white/30">Minor scuffs & sticker residue (authentic collector look)</p>
                </div>
              </label>
            </motion.section>
          )}
        </AnimatePresence>

        {/* ── Step 4: Generate CTA ─────────────────────────── */}
        <AnimatePresence>
          {imageBase64 && (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full max-w-lg py-6 space-y-4"
            >
              <motion.button
                whileHover={{ scale: isGenerating ? 1 : 1.02 }}
                whileTap={{ scale: isGenerating ? 1 : 0.97 }}
                onClick={handleGenerate}
                disabled={isGenerating || !imageBase64}
                className="relative overflow-hidden w-full py-5 rounded-2xl font-display font-extrabold text-xl text-black disabled:opacity-60"
                style={{
                  background: isGenerating
                    ? "linear-gradient(135deg, #374151 0%, #1F2937 100%)"
                    : "linear-gradient(135deg, #F59E0B 0%, #EF4444 100%)",
                  boxShadow: isGenerating
                    ? "none"
                    : "0 0 60px rgba(245,158,11,0.45), 0 4px 32px rgba(245,158,11,0.3)",
                }}
              >
                {!isGenerating && (
                  <span
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.14) 50%, transparent 100%)",
                      backgroundSize: "200% 100%",
                      animation: "shimmer 2s linear infinite",
                    }}
                  />
                )}
                <span className="relative z-10 flex items-center justify-center gap-3">
                  {isGenerating ? (
                    <>
                      <span className="w-5 h-5 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                      <span className="text-white/80">Generating…</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-5 h-5" />
                      Generate My Figure
                    </>
                  )}
                </span>
              </motion.button>

              {/* Progress */}
              <AnimatePresence>
                {jobStatus !== "idle" && (
                  <ProgressIndicator
                    status={jobStatus}
                    progress={progress}
                    score={score}
                  />
                )}
              </AnimatePresence>

              {/* Error */}
              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm"
                  >
                    {error}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.section>
          )}
        </AnimatePresence>

        {/* ── Result Preview ───────────────────────────────── */}
        <AnimatePresence>
          {hasResult && previewUrl && (
            <motion.section
              ref={resultRef}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="w-full max-w-lg py-8 space-y-2"
            >
              <StepHeader number={5} title="Your action figure" />
              <PreviewCard
                previewUrl={previewUrl}
                score={score}
                isPaid={isPaid}
                hdUrl={hdUrl ?? undefined}
                onUnlock={handleUnlock}
                onShare={() => setShareOpen(true)}
                isCheckingOut={isCheckingOut}
              />
            </motion.section>
          )}
        </AnimatePresence>

        {/* ── Divider ──────────────────────────────────────── */}
        <div className="w-full max-w-lg border-t border-white/[0.06] my-8" />

        {/* ── Pricing ──────────────────────────────────────── */}
        <section className="w-full max-w-lg py-4">
          <PricingSection
            hasPreview={!!previewUrl}
            onGenerate={previewUrl ? handleUnlock : handleGenerate}
          />
        </section>

        {/* ── Gallery ──────────────────────────────────────── */}
        <section className="w-full max-w-lg py-12">
          <ExampleGallery />
        </section>

        {/* ── Testimonials ─────────────────────────────────── */}
        <section className="w-full max-w-lg py-4">
          <TestimonialsSection />
        </section>

        {/* ── FAQ ──────────────────────────────────────────── */}
        <section className="w-full max-w-lg py-12">
          <FAQSection />
        </section>

        {/* ── Footer ───────────────────────────────────────── */}
        <footer className="w-full max-w-lg py-8 border-t border-white/[0.06] space-y-4">
          <div className="flex items-center justify-between text-xs text-white/30">
            <span>© 2025 Action Figure Box LLC</span>
            <div className="flex gap-4">
              <a href="/privacy" className="hover:text-white/60 transition-colors">Privacy</a>
              <a href="/terms" className="hover:text-white/60 transition-colors">Terms</a>
            </div>
          </div>
          <p className="text-xs text-white/20 text-center">
            Action Figure Box is not affiliated with any toy manufacturer.
            All generated figures are digital art for personal use.
          </p>
        </footer>
      </div>

      {/* ── Sticky mobile CTA ────────────────────────────── */}
      <AnimatePresence>
        {!imageBase64 && (
          <motion.div
            initial={{ y: 80 }}
            animate={{ y: 0 }}
            exit={{ y: 80 }}
            className="fixed bottom-0 inset-x-0 z-30 p-4 pb-6 bg-gradient-to-t from-base to-transparent safe-area-bottom"
          >
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                stepRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
              }}
              className="relative overflow-hidden w-full max-w-sm mx-auto flex items-center justify-center gap-2 py-4 rounded-2xl font-display font-bold text-base text-black"
              style={{
                background: "linear-gradient(135deg, #F59E0B 0%, #EF4444 100%)",
                boxShadow: "0 0 40px rgba(245,158,11,0.35)",
              }}
            >
              <span
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.13) 50%, transparent 100%)",
                  backgroundSize: "200% 100%",
                  animation: "shimmer 2s linear infinite",
                }}
              />
              <Zap className="w-4 h-4 relative z-10" />
              <span className="relative z-10">Create My Figure · $6.99</span>
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Share Sheet ──────────────────────────────────── */}
      <ShareSheet
        previewUrl={previewUrl ?? ""}
        open={shareOpen}
        onClose={() => setShareOpen(false)}
      />

      {/* ── Diagnostics Panel (debug=1 only) ─────────────── */}
      {debug && <DiagnosticsPanel jobId={jobId ?? undefined} />}
    </div>
  );
}

// ─── Step header helper ───────────────────────────────────────────────────────

function StepHeader({ number, title }: { number: number; title: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-7 h-7 rounded-full bg-amber-DEFAULT/15 border border-amber-DEFAULT/30 text-amber-DEFAULT text-xs font-bold flex items-center justify-center">
        {number}
      </span>
      <h2 className="font-display font-bold text-lg text-white">{title}</h2>
    </div>
  );
}
