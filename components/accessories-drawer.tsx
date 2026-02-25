"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Plus, X } from "lucide-react";
import { getRoleById } from "@/config/roles";
import { cn } from "@/lib/utils";

interface AccessoriesDrawerProps {
  roleId: string;
  accessories: string[];
  onChange: (accessories: string[]) => void;
  disabled?: boolean;
}

export function AccessoriesDrawer({
  roleId,
  accessories,
  onChange,
  disabled,
}: AccessoriesDrawerProps) {
  const [open, setOpen] = useState(false);
  const [newItem, setNewItem] = useState("");

  const role = getRoleById(roleId);
  const displayList = accessories.length > 0 ? accessories : role.accessories;

  const removeItem = (i: number) => {
    const next = [...displayList];
    next.splice(i, 1);
    onChange(next);
  };

  const addItem = () => {
    const trimmed = newItem.trim();
    if (!trimmed || displayList.includes(trimmed)) return;
    onChange([...displayList, trimmed]);
    setNewItem("");
  };

  const resetToDefault = () => onChange([]);

  return (
    <div className="w-full">
      <button
        onClick={() => setOpen(!open)}
        disabled={disabled}
        className={cn(
          "flex items-center gap-2 text-xs text-white/40 hover:text-white/60 transition-colors",
          disabled && "opacity-50 cursor-not-allowed"
        )}
      >
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown className="w-3.5 h-3.5" />
        </motion.div>
        Advanced: edit accessories
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="mt-3 p-4 rounded-xl bg-white/[0.03] border border-white/8 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs text-white/50 font-medium uppercase tracking-wider">
                  Accessories in blister
                </p>
                <button
                  onClick={resetToDefault}
                  className="text-xs text-white/30 hover:text-amber-DEFAULT transition-colors"
                >
                  Reset to default
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {displayList.map((item, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1.5 text-xs bg-white/[0.06] text-white/70 px-2.5 py-1 rounded-full border border-white/10"
                  >
                    {item}
                    <button
                      onClick={() => removeItem(i)}
                      className="text-white/30 hover:text-red-400 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>

              {displayList.length < 6 && (
                <div className="flex gap-2">
                  <input
                    value={newItem}
                    onChange={(e) => setNewItem(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addItem()}
                    placeholder="Add accessory…"
                    maxLength={40}
                    className="flex-1 text-xs bg-white/[0.05] border border-white/10 rounded-lg px-3 py-1.5 text-white placeholder-white/30 focus:outline-none focus:border-amber-DEFAULT/50"
                  />
                  <button
                    onClick={addItem}
                    disabled={!newItem.trim()}
                    className="p-1.5 rounded-lg bg-amber-DEFAULT/20 text-amber-DEFAULT border border-amber-DEFAULT/30 hover:bg-amber-DEFAULT/30 transition-colors disabled:opacity-40"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
