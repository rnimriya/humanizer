import {
  FileText,
  Gauge,
  Languages,
  Lock,
  Sparkles,
  Zap,
} from "lucide-react";

const features = [
  {
    icon: Sparkles,
    title: "8 Writing Modes",
    description:
      "Standard, Academic, Simple, Flowing, Informal, Formal, Expand, Shorten. Plus custom instructions for Pro+.",
  },
  {
    icon: Gauge,
    title: "Detection Scores",
    description:
      "Before/after AI probability scores. Transparent risk reduction metrics, not bypass guarantees.",
  },
  {
    icon: Zap,
    title: "Sub-5s Processing",
    description:
      "Fast mode powered by GPT-4o-mini. Premium mode available for complex long-form content.",
  },
  {
    icon: FileText,
    title: "File Upload",
    description:
      "Upload .txt, .md, .docx, .pdf files. We extract text and humanize in one click.",
  },
  {
    icon: Languages,
    title: "SEO Preservation",
    description:
      "Mark keywords to preserve. Facts, stats, URLs, and citations stay intact.",
  },
  {
    icon: Lock,
    title: "REST API",
    description:
      "Full API access with Ultra plan. Rate-limited API keys with credit packs available.",
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Everything you need to humanize AI text
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            Transparent detection reduction with powerful editing modes. No magic
            promises, just better writing.
          </p>
        </div>

        <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="group relative rounded-xl border bg-card/50 p-6 backdrop-blur-sm transition-shadow hover:shadow-md"
            >
              <div className="mb-4 inline-flex rounded-lg bg-primary/10 p-3 text-primary">
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold">{title}</h3>
              <p className="mt-2 text-muted-foreground">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
