"use client";

import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface AdvancedOptionsProps {
  customInstructions: string;
  onCustomInstructionsChange: (v: string) => void;
  preserveKeywords: string;
  onPreserveKeywordsChange: (v: string) => void;
}

export function AdvancedOptions({
  customInstructions,
  onCustomInstructionsChange,
  preserveKeywords,
  onPreserveKeywordsChange,
}: AdvancedOptionsProps) {
  return (
    <div className="rounded-lg border bg-muted/30 p-4 space-y-4">
      <div className="space-y-2">
        <Label htmlFor="custom-instructions">
          Custom instructions{" "}
          <span className="text-xs text-muted-foreground">({customInstructions.length}/500)</span>
        </Label>
        <Textarea
          id="custom-instructions"
          value={customInstructions}
          onChange={(e) => onCustomInstructionsChange(e.target.value.slice(0, 500))}
          placeholder="e.g. Write in first person, use a skeptical tone, keep technical terms..."
          className="resize-none"
          rows={3}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="preserve-keywords">
          Preserve keywords{" "}
          <span className="text-xs text-muted-foreground">(comma-separated)</span>
        </Label>
        <input
          id="preserve-keywords"
          type="text"
          value={preserveKeywords}
          onChange={(e) => onPreserveKeywordsChange(e.target.value)}
          placeholder="e.g. SEO, brand name, technical term"
          className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        />
      </div>
    </div>
  );
}
