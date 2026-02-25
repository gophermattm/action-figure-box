"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { IMAGE_MODEL_CONFIG } from "@/config/imageModel";
import type { BakeoffReport } from "@/types";

interface DiagnosticsPanelProps {
  jobId?: string;
}

export function DiagnosticsPanel({ jobId }: DiagnosticsPanelProps) {
  const [report, setReport] = useState<BakeoffReport | null>(null);
  const [loading, setLoading] = useState(false);

  const runBakeoff = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/bakeoff?debug=1&run=1");
      const data = await res.json();
      setReport(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Auto-fetch last report on mount
    fetch("/api/bakeoff?debug=1")
      .then((r) => r.json())
      .then((d) => {
        if (d.winner) setReport(d);
      })
      .catch(() => {});
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed bottom-4 right-4 z-50 w-80 max-h-[80vh] overflow-y-auto"
    >
      <div className="bg-black/90 border border-amber-DEFAULT/30 rounded-2xl p-4 text-xs font-mono shadow-2xl space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-amber-DEFAULT font-bold">⚙ DIAGNOSTICS</span>
          <span className="text-white/30">?debug=1</span>
        </div>

        {/* Current model */}
        <div className="space-y-1 border border-white/10 rounded-lg p-3">
          <p className="text-white/50 uppercase tracking-wider text-[10px]">Active Model</p>
          <p className="text-white">{IMAGE_MODEL_CONFIG.modelId}</p>
          <p className="text-white/50">
            Provider: {IMAGE_MODEL_CONFIG.provider} · Variant: {IMAGE_MODEL_CONFIG.promptVariant}
          </p>
          <p className="text-white/50">
            Bakeoff score: {IMAGE_MODEL_CONFIG.bakeoffScore}/60
          </p>
          <p className="text-white/30 text-[10px] break-all">
            Selected: {IMAGE_MODEL_CONFIG.selectedAt}
          </p>
        </div>

        {/* Job info */}
        {jobId && (
          <div className="space-y-1 border border-white/10 rounded-lg p-3">
            <p className="text-white/50 uppercase tracking-wider text-[10px]">Current Job</p>
            <p className="text-white/70 break-all">{jobId}</p>
          </div>
        )}

        {/* Bakeoff report */}
        {report && (
          <div className="space-y-1 border border-white/10 rounded-lg p-3">
            <p className="text-white/50 uppercase tracking-wider text-[10px]">Last Bakeoff</p>
            <p className="text-green-400">Winner: {report.winner.label}</p>
            <pre className="text-white/40 whitespace-pre-wrap text-[10px]">
              {report.summary}
            </pre>
            <p className="text-white/30 text-[10px]">Run: {report.runAt}</p>
          </div>
        )}

        {/* Run bakeoff button */}
        <button
          onClick={runBakeoff}
          disabled={loading}
          className="w-full py-2 rounded-lg bg-amber-DEFAULT/20 text-amber-DEFAULT border border-amber-DEFAULT/30 hover:bg-amber-DEFAULT/30 transition-colors disabled:opacity-50"
        >
          {loading ? "Running bakeoff…" : "▶ Run Bakeoff Now"}
        </button>

        <p className="text-white/20 text-center text-[10px]">
          CLI: npx tsx tools/run-bakeoff.ts
        </p>
      </div>
    </motion.div>
  );
}
