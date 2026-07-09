"use client";

import { Loader2, Zap, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ModeSelector } from "./mode-selector";
import type { HumanizeMode } from "@/lib/constants";

interface EditorControlsProps {
  mode: HumanizeMode;
  onModeChange: (mode: HumanizeMode) => void;
  modelTier: "fast" | "premium";
  onModelTierChange: (tier: "fast" | "premium") => void;
  detectEnabled: boolean;
  onDetectChange: (v: boolean) => void;
  onHumanize: () => void;
  isProcessing: boolean;
  disabled: boolean;
}

export function EditorControls({
  mode,
  onModeChange,
  modelTier,
  onModelTierChange,
  detectEnabled,
  onDetectChange,
  onHumanize,
  isProcessing,
  disabled,
}: EditorControlsProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-3">
        <ModeSelector value={mode} onChange={onModeChange} />

        {/* Model toggle */}
        <div className="flex items-center rounded-md border text-sm">
          <button
            onClick={() => onModelTierChange("fast")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-l-md transition-colors ${
              modelTier === "fast"
                ? "bg-primary text-primary-foreground"
                : "hover:bg-muted"
            }`}
            type="button"
          >
            <Zap className="h-3.5 w-3.5" />
            Fast
          </button>
          <button
            onClick={() => onModelTierChange("premium")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-r-md border-l transition-colors ${
              modelTier === "premium"
                ? "bg-primary text-primary-foreground"
                : "hover:bg-muted"
            }`}
            type="button"
          >
            <Star className="h-3.5 w-3.5" />
            Premium
          </button>
        </div>

        {/* Detect toggle */}
        <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
          <input
            type="checkbox"
            checked={detectEnabled}
            onChange={(e) => onDetectChange(e.target.checked)}
            className="h-4 w-4 rounded border-input"
          />
          AI detection scan
        </label>
      </div>

      <Button
        size="lg"
        onClick={onHumanize}
        disabled={disabled || isProcessing}
        className="min-w-[140px]"
      >
        {isProcessing ? (
          <>
            <Loader2 className="animate-spin" />
            Processing...
          </>
        ) : (
          "Humanize"
        )}
      </Button>
    </div>
  );
}
