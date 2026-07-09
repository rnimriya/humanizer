"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { HUMANIZE_MODES, MODE_LABELS, MODE_DESCRIPTIONS, type HumanizeMode } from "@/lib/constants";
import { Info } from "lucide-react";

interface ModeSelectorProps {
  value: HumanizeMode;
  onChange: (value: HumanizeMode) => void;
}

export function ModeSelector({ value, onChange }: ModeSelectorProps) {
  return (
    <div className="flex items-center gap-2">
      <label htmlFor="mode" className="text-sm font-medium">
        Mode:
      </label>
      <Select value={value} onValueChange={(v) => onChange(v as HumanizeMode)}>
        <SelectTrigger id="mode" className="w-[180px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {HUMANIZE_MODES.map((mode) => (
            <SelectItem key={mode} value={mode}>
              {MODE_LABELS[mode]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <button type="button" className="text-muted-foreground">
              <Info className="h-4 w-4" />
            </button>
          </TooltipTrigger>
          <TooltipContent className="max-w-xs">
            <p className="text-sm">{MODE_DESCRIPTIONS[value]}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
}
