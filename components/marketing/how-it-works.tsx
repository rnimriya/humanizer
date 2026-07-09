import { ArrowRight } from "lucide-react";

const steps = [
  {
    step: "1",
    title: "Paste or upload",
    description:
      "Add your AI-generated text or upload a document. Up to 2,000 words per request on Ultra.",
  },
  {
    step: "2",
    title: "Select mode & humanize",
    description:
      "Choose from 8 modes (standard, academic, informal, etc.). Hit Humanize and get results in seconds.",
  },
  {
    step: "3",
    title: "Review scores & copy",
    description:
      "See before/after detection scores. Copy result or download. Track usage in your dashboard.",
  },
];

export function HowItWorksSection() {
  return (
    <section className="bg-muted/30 px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            How it works
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            Three simple steps to humanize your AI text
          </p>
        </div>

        <div className="mt-16 grid gap-8 md:grid-cols-3">
          {steps.map(({ step, title, description }, idx) => (
            <div key={step} className="relative">
              <div className="flex flex-col items-center text-center">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-xl font-bold text-primary-foreground">
                  {step}
                </div>
                <h3 className="text-xl font-semibold">{title}</h3>
                <p className="mt-2 text-muted-foreground">{description}</p>
              </div>
              {idx < steps.length - 1 && (
                <ArrowRight className="absolute right-0 top-6 hidden h-6 w-6 -translate-x-1/2 translate-y-1/2 text-muted-foreground md:block lg:right-8" />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
