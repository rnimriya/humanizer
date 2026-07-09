import { EditorShell } from "@/components/editor/editor-shell";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Editor",
  description: "Humanize AI-generated text",
};

export default function EditorPage() {
  return <EditorShell />;
}
