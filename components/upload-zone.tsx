"use client";

import React, { useCallback, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, Camera, X, ShieldCheck } from "lucide-react";
import imageCompression from "browser-image-compression";
import { cn } from "@/lib/utils";

interface UploadZoneProps {
  onImageReady: (base64: string, preview: string) => void;
  preview?: string;
  onClear: () => void;
  disabled?: boolean;
}

export function UploadZone({
  onImageReady,
  preview,
  onClear,
  disabled,
}: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const processFile = useCallback(
    async (file: File) => {
      if (!file.type.startsWith("image/")) {
        setError("Please upload an image file.");
        return;
      }
      if (file.size > 20 * 1024 * 1024) {
        setError("File too large. Max 20MB.");
        return;
      }

      setError(null);
      setProcessing(true);

      try {
        const compressed = await imageCompression(file, {
          maxSizeMB: 1.5,
          maxWidthOrHeight: 1280,
          useWebWorker: true,
          fileType: "image/jpeg",
          initialQuality: 0.88,
        });

        const base64 = await imageCompression.getDataUrlFromFile(compressed);
        onImageReady(base64, base64);
      } catch (err) {
        setError("Could not process image. Please try another.");
        console.error(err);
      } finally {
        setProcessing(false);
      }
    },
    [onImageReady]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const onFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  if (preview) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative w-full aspect-[3/4] max-w-xs mx-auto"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={preview}
          alt="Your selfie"
          className="w-full h-full object-cover rounded-2xl border border-white/10"
        />
        <div className="absolute inset-0 rounded-2xl ring-2 ring-amber-DEFAULT/60 ring-offset-2 ring-offset-base" />
        <button
          onClick={onClear}
          disabled={disabled}
          className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 border border-white/20 text-white hover:bg-red-500/80 transition-colors"
          aria-label="Remove image"
        >
          <X className="w-4 h-4" />
        </button>
        <div className="absolute bottom-2 left-2 right-2 text-center">
          <span className="text-xs bg-black/60 text-green-400 px-2 py-1 rounded-full backdrop-blur-sm">
            ✓ Selfie ready
          </span>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="w-full max-w-xs mx-auto space-y-3">
      <motion.div
        animate={
          dragging
            ? { scale: 1.02 }
            : processing
            ? { opacity: [1, 0.7, 1] }
            : { scale: 1, opacity: 1 }
        }
        transition={
          processing
            ? { repeat: Infinity, duration: 1.2 }
            : { type: "spring", stiffness: 300 }
        }
        onClick={() => !disabled && !processing && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "relative cursor-pointer rounded-2xl border-2 border-dashed transition-all duration-200",
          "aspect-[3/4] flex flex-col items-center justify-center gap-4 p-6 text-center",
          dragging
            ? "upload-active"
            : "border-white/20 hover:border-amber-DEFAULT/50 hover:bg-white/[0.02]",
          disabled && "opacity-50 cursor-not-allowed"
        )}
      >
        {/* Subtle gradient background */}
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-purple-DEFAULT/5 to-amber-DEFAULT/5" />

        <AnimatePresence mode="wait">
          {processing ? (
            <motion.div
              key="processing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-3 relative z-10"
            >
              <div className="w-12 h-12 rounded-full border-2 border-amber-DEFAULT border-t-transparent animate-spin" />
              <p className="text-sm text-white/60">Compressing…</p>
            </motion.div>
          ) : (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-4 relative z-10"
            >
              <motion.div
                animate={{ y: [0, -4, 0] }}
                transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                className="w-16 h-16 rounded-2xl bg-amber-DEFAULT/10 border border-amber-DEFAULT/20 flex items-center justify-center"
              >
                <Upload className="w-7 h-7 text-amber-DEFAULT" />
              </motion.div>
              <div>
                <p className="font-display font-bold text-white text-lg leading-tight">
                  Drop your selfie here
                </p>
                <p className="text-sm text-white/50 mt-1">
                  or tap to choose photo
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs text-white/40">
                <Camera className="w-3.5 h-3.5" />
                <span>Face clearly visible · JPG/PNG/HEIC</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Privacy note */}
      <div className="flex items-start gap-2 text-xs text-white/40">
        <ShieldCheck className="w-3.5 h-3.5 mt-0.5 shrink-0 text-green-400/60" />
        <span>
          Your selfie is compressed locally, never stored permanently, and
          deleted after generation.
        </span>
      </div>

      {/* Error */}
      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-xs text-red-400 text-center"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="user"
        className="hidden"
        onChange={onFileChange}
        disabled={disabled || processing}
      />
    </div>
  );
}
