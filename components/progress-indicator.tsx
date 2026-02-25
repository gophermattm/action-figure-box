"use client";

import { motion, AnimatePresence } from "framer-motion";
import type { JobStatus } from "@/types";

const STEP_LABELS: Record<JobStatus, string> = {
  idle: "Ready",
  uploading: "Uploading selfie…",
  generating: "Generating your figure…",
  scoring: "Running realism check…",
  regenerating: "Enhancing realism…",
  done: "Your figure is ready!",
  failed: "Generation failed",
};

const STEP_ICONS: Record<JobStatus, string> = {
  idle: "⚡",
  uploading: "📤",
  generating: "🎨",
  scoring: "🔬",
  regenerating: "✨",
  done: "🎉",
  failed: "❌",
};

interface ProgressIndicatorProps {
  status: JobStatus;
  progress: number;
  score?: number;
}

export function ProgressIndicator({
  status,
  progress,
  score,
}: ProgressIndicatorProps) {
  if (status === "idle") return null;

  const isError = status === "failed";
  const isDone = status === "done";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      className="w-full space-y-3"
    >
      {/* Status label */}
      <div className="flex items-center gap-2">
        <AnimatePresence mode="wait">
          <motion.span
            key={status}
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            className="text-xl"
          >
            {STEP_ICONS[status]}
          </motion.span>
        </AnimatePresence>
        <AnimatePresence mode="wait">
          <motion.span
            key={status}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className={`text-sm font-medium ${
              isError ? "text-red-400" : isDone ? "text-green-400" : "text-white/80"
            }`}
          >
            {STEP_LABELS[status]}
          </motion.span>
        </AnimatePresence>

        {isDone && score != null && score >= 0 && (
          <span className="ml-auto text-xs text-white/40">
            Realism {score}/60
          </span>
        )}
      </div>

      {/* Progress bar */}
      {!isError && (
        <div className="w-full h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
          <motion.div
            className={`h-full rounded-full ${
              isDone
                ? "bg-gradient-to-r from-green-500 to-emerald-400"
                : "bg-gradient-to-r from-amber-DEFAULT to-orange-500"
            }`}
            initial={{ width: "0%" }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        </div>
      )}

      {/* Sub-steps for generating */}
      {(status === "generating" || status === "regenerating") && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-xs text-white/40 text-center"
        >
          {status === "regenerating"
            ? "Score didn't meet threshold — regenerating with enhanced prompt…"
            : "Building your blister pack · typically 15–45 seconds"}
        </motion.p>
      )}
    </motion.div>
  );
}
