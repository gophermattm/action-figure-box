"use client";

import { motion } from "framer-motion";
import { ROLES } from "@/config/roles";
import { cn } from "@/lib/utils";

interface RoleChipsProps {
  selected: string;
  onChange: (roleId: string) => void;
  disabled?: boolean;
}

const containerVariants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.05 },
  },
};

const chipVariants = {
  hidden: { opacity: 0, scale: 0.8 },
  show: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 400 } },
};

export function RoleChips({ selected, onChange, disabled }: RoleChipsProps) {
  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="flex flex-wrap justify-center gap-2.5"
    >
      {ROLES.map((role) => {
        const isSelected = selected === role.id;
        return (
          <motion.button
            key={role.id}
            variants={chipVariants}
            whileHover={{ scale: disabled ? 1 : 1.04 }}
            whileTap={{ scale: disabled ? 1 : 0.96 }}
            onClick={() => !disabled && onChange(role.id)}
            disabled={disabled}
            className={cn(
              "relative flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium",
              "border transition-all duration-200 select-none",
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-DEFAULT",
              isSelected
                ? "text-black border-transparent font-bold"
                : "bg-white/[0.04] border-white/10 text-white/70 hover:bg-white/[0.07] hover:text-white hover:border-white/20",
              disabled && "opacity-50 cursor-not-allowed"
            )}
            style={
              isSelected
                ? {
                    background: `linear-gradient(135deg, ${role.accentColor}EE 0%, ${role.accentColor}BB 100%)`,
                    boxShadow: `0 0 20px ${role.accentColor}55`,
                  }
                : undefined
            }
          >
            <span className="text-base leading-none">{role.emoji}</span>
            <span>{role.label}</span>
            {isSelected && (
              <motion.div
                layoutId="chip-glow"
                className="absolute inset-0 rounded-full"
                style={{
                  background: `radial-gradient(ellipse at 50% 0%, ${role.accentColor}33 0%, transparent 70%)`,
                }}
              />
            )}
          </motion.button>
        );
      })}
    </motion.div>
  );
}
