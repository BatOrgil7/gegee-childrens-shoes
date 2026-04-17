import type { Metadata } from "next";

import { Card } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "FAQ",
};

const faqs = [
  {
    question: "How long does Ulaanbaatar delivery take?",
    answer: "Most city deliveries are packed the same day and arrive within 24 hours, depending on district traffic and order volume.",
  },
  {
    question: "Do you offer returns or exchanges?",
    answer: "Yes. Unworn shoes in original condition can be exchanged after fit checks. Contact us first so we can prepare the right replacement size.",
  },
  {
    question: "Can I reserve a size at the store?",
    answer: "Absolutely. Message the Facebook page or call the shop and our team can hold sizes for same-day pickup when available.",
  },
  {
    question: "Which payment methods do you support?",
    answer: "QPay, international card payments through Stripe Checkout, and cash on delivery are all included in this build.",
  },
];

export default function FaqPage() {
  return (
    <div className="page-shell space-y-6 py-10">
      <div>
        <p className="subtle-kicker">FAQ</p>
        <h1 className="section-heading mt-2">Helpful answers for parents</h1>
      </div>
      {faqs.map((faq) => (
        <Card key={faq.question} className="p-5">
          <details open={faq === faqs[0]}>
            <summary className="cursor-pointer list-none font-heading text-xl font-extrabold">
              {faq.question}
            </summary>
            <p className="mt-4 text-sm leading-7 text-ink/70">{faq.answer}</p>
          </details>
        </Card>
      ))}
    </div>
  );
}
