"use client";

import { Copy, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { countWords } from "@/lib/utils";

interface EditorOutputProps {
  value: string;
}

export function EditorOutput({ value }: EditorOutputProps) {
  const wordCount = countWords(value);

  const handleCopy = () => {
    navigator.clipboard.writeText(value);
  };

  const handleDownload = () => {
    const blob = new Blob([value], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `humanized-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between text-base">
          <span>Output</span>
          <div className="flex items-center gap-2">
            <span className="text-sm font-normal text-muted-foreground">
              {wordCount} words
            </span>
            {value && (
              <>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleCopy}
                  className="h-7"
                >
                  <Copy className="h-3.5 w-3.5" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleDownload}
                  className="h-7"
                >
                  <Download className="h-3.5 w-3.5" />
                </Button>
              </>
            )}
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="min-h-[400px] whitespace-pre-wrap rounded-md border bg-muted/30 p-3 font-mono text-sm">
          {value || (
            <span className="text-muted-foreground">
              Humanized text will appear here...
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
