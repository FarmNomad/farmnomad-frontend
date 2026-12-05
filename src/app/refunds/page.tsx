import type { Metadata } from "next";
import { Email, LegalPage, Section } from "@/components/site/LegalPage";

export const metadata: Metadata = { title: "Refunds and cancellations | FarmNomad", description: "When you can cancel, how to report a problem with an order, and how refunds are paid." };

export default function Refunds() {
  return (
    <LegalPage
      title="Refunds and cancellations"
      updated="5 December 2026"
      intro={<p>Fresh food can&apos;t be sent back and resold, so the usual 14-day right to cancel doesn&apos;t apply to it. Your right to food that is safe and as described always does. Here is how that works.</p>}
    >
      <Section title="Cancelling an order">
        <ul>
          <li><strong>Farm orders:</strong> you can cancel until the farm has packed it. After that it is on its way to you.</li>
          <li><strong>NomadEat meals:</strong> your card is only held when you order. If you or the kitchen cancel before cooking starts, the hold is released and you pay nothing. Once cooking starts, the meal is charged.</li>
        </ul>
      </Section>
      <Section title="Something wrong with your order">
        <p>If anything arrives damaged, spoiled, missing or not as described, open the order and choose <strong>Report a problem</strong> within 48 hours. A photo helps us sort it quickly. We will refund, part-refund or replace it, depending on what happened.</p>
      </Section>
      <Section title="If it never arrives">
        <p>If an order is not delivered, you get your money back in full, including the delivery fee.</p>
      </Section>
      <Section title="How refunds are paid">
        <p>Refunds go back to the card you paid with, through Stripe. They usually show in 5 to 10 working days, depending on your bank.</p>
      </Section>
      <Section title="Still not happy">
        <p>Email <Email /> and we will look again. Your rights under the Consumer Rights Act 2015 are not affected.</p>
      </Section>
    </LegalPage>
  );
}
