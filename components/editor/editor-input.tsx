"use client";

import { useRef } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, X } from "lucide-react";
import { countWords } from "@/lib/utils";
import { toast } from "sonner";
import { MAX_FILE_SIZE_BYTES } from "@/lib/constants";

interface EditorInputProps {
  value: string;
  onChange: (value: string) => void;
  isProcessing?: boolean;
}

export function EditorInput({ value, onChange, isProcessing = false }: EditorInputProps) {
  const wordCount = countWords(value);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (file: File) => {
    if (file.size > MAX_FILE_SIZE_BYTES) {
      toast.error("File too large. Maximum 5MB.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      if (!res.ok) {
        const err = await res.json();
        toast.error(err.message || "Failed to parse file");
        return;
      }
      const { text } = await res.json();
      onChange(text);
      toast.success(`Loaded ${countWords(text).toLocaleString()} words from ${file.name}`);
    } catch {
      toast.error("Failed to upload file");
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFileUpload(file);
  };

  return (
    <Card
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
    >
      <CardHeader>
        <CardTitle className="flex items-center justify-between text-base">
          <span>Input</span>
          <div className="flex items-center gap-2">
            <span className="text-sm font-normal text-muted-foreground">
              {wordCount.toLocaleString()} words
            </span>
            {value && (
              <Button
                size="sm"
                variant="ghost"
                className="h-7 px-2 text-xs"
                onClick={() => onChange("")}
                disabled={isProcessing}
                aria-label="Clear input"
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            )}
            <Button
              size="sm"
              variant="ghost"
              className="h-7 px-2 text-xs"
              onClick={() => fileRef.current?.click()}
              disabled={isProcessing}
            >
              <Upload className="h-3.5 w-3.5 mr-1" />
              Upload
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept=".txt,.md,.docx,.pdf"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileUpload(file);
                e.target.value = "";
              }}
            />
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Paste your AI-generated text here, or drag & drop a file (.txt, .md, .docx, .pdf)..."
          className="min-h-[400px] resize-none font-mono text-sm"
          disabled={isProcessing}
        />
      </CardContent>
    </Card>
  );
}
