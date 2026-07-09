"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { EditorInput } from "./editor-input";
import { EditorOutput } from "./editor-output";
import { EditorControls } from "./editor-controls";
import { DetectionPanel } from "./detection-panel";
import { AdvancedOptions } from "./advanced-options";
import type { HumanizeMode } from "@/lib/constants";

export function EditorShell() {
  const qc = useQueryClient();

  const [inputText, setInputText] = useState("");
  const [outputText, setOutputText] = useState("");
  const [mode, setMode] = useState<HumanizeMode>("standard");
  const [modelTier, setModelTier] = useState<"fast" | "premium">("fast");
  const [customInstructions, setCustomInstructions] = useState("");
  const [preserveKeywords, setPreserveKeywords] = useState("");
  const [detectEnabled, setDetectEnabled] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [detectionBefore, setDetectionBefore] = useState<number | null>(null);
  const [detectionAfter, setDetectionAfter] = useState<number | null>(null);

  const handleHumanize = async () => {
    if (!inputText.trim()) return;

    setIsProcessing(true);
    setOutputText("");
    setDetectionBefore(null);
    setDetectionAfter(null);

    try {
      const keywords = preserveKeywords
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean);

      const response = await fetch("/api/humanize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: inputText,
          mode,
          model: modelTier,
          detect: detectEnabled,
          ...(customInstructions.trim() && { customInstructions: customInstructions.trim() }),
          ...(keywords.length > 0 && { preserveKeywords: keywords }),
        }),
      });

      if (!response.ok) {
        const err = await response.json();
        if (response.status === 402) {
          toast.error(err.message || "Quota exceeded", {
            action: { label: "Upgrade", onClick: () => window.location.href = "/billing" },
          });
        } else {
          toast.error(err.message || "Failed to humanize text");
        }
        return;
      }

      const data = await response.json();
      setOutputText(data.output_text);
      setDetectionBefore(data.detection_before);
      setDetectionAfter(data.detection_after);

      // Refresh usage meter
      qc.invalidateQueries({ queryKey: ["usage"] });

      toast.success("Humanized successfully!");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Network error");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="space-y-4">
        <EditorControls
          mode={mode}
          onModeChange={setMode}
          modelTier={modelTier}
          onModelTierChange={setModelTier}
          detectEnabled={detectEnabled}
          onDetectChange={setDetectEnabled}
          onHumanize={handleHumanize}
          isProcessing={isProcessing}
          disabled={!inputText.trim()}
        />

        {mode === "custom" && (
          <AdvancedOptions
            customInstructions={customInstructions}
            onCustomInstructionsChange={setCustomInstructions}
            preserveKeywords={preserveKeywords}
            onPreserveKeywordsChange={setPreserveKeywords}
          />
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          <EditorInput
            value={inputText}
            onChange={setInputText}
            isProcessing={isProcessing}
          />
          <EditorOutput value={outputText} />
        </div>

        {(detectionBefore !== null || detectionAfter !== null) && (
          <DetectionPanel before={detectionBefore} after={detectionAfter} />
        )}
      </div>
    </div>
  );
}
