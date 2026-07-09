import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "Does this bypass AI detectors?",
    answer:
      "We don't guarantee bypass of any specific AI detector. Our tool rewrites text to sound more human and shows before/after detection risk scores. Detection tools vary in accuracy and update frequently.",
  },
  {
    question: "How does detection scoring work?",
    answer:
      "We use an internal heuristic classifier that estimates human vs AI probability based on sentence structure, vocabulary diversity, and phrasing patterns. Scores are estimates, not guarantees.",
  },
  {
    question: "What happens to my text?",
    answer:
      "We process text using OpenAI/Anthropic APIs. Completed jobs are stored in your account for history (paid plans). We do not train models on your data. See our Privacy Policy for details.",
  },
  {
    question: "Can I preserve specific keywords or phrases?",
    answer:
      "Yes! Use the 'Preserve keywords' field to list phrases that must remain unchanged. Useful for brand names, technical terms, or SEO keywords.",
  },
  {
    question: "What's the difference between fast and premium models?",
    answer:
      "Fast mode uses GPT-4o-mini for quick results (<5s). Premium mode uses GPT-4o for higher quality on complex long-form content. Premium costs 2× the word credits.",
  },
  {
    question: "Do word limits reset monthly?",
    answer:
      "Yes. Monthly word quotas reset 30 days from your billing date. API credits roll over and never expire.",
  },
  {
    question: "Can I upgrade or downgrade anytime?",
    answer:
      "Yes. Upgrades take effect immediately. Downgrades apply at the end of your billing period. Manage subscriptions via the billing dashboard.",
  },
  {
    question: "Is there a refund policy?",
    answer:
      "We offer a 7-day money-back guarantee for paid plans. Contact support within 7 days of purchase if you're not satisfied.",
  },
];

export function FAQSection() {
  return (
    <section id="faq" className="px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Frequently asked questions
          </h2>
        </div>

        <Accordion type="single" collapsible className="mt-12">
          {faqs.map((faq, idx) => (
            <AccordionItem key={idx} value={`item-${idx}`}>
              <AccordionTrigger className="text-left">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
