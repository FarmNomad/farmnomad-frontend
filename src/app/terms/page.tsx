import type { Metadata } from "next";
import Link from "next/link";
import { Email, LegalPage, Section } from "@/components/site/LegalPage";

export const metadata: Metadata = { title: "Terms of service | FarmNomad", description: "The agreement between you and FarmNomad when you buy, sell, cook, donate or deliver food." };

export default function Terms() {
  return (
    <LegalPage
      title="Terms of service"
      updated="5 December 2026"
      intro={
        <p>
          FarmNomad is a marketplace. Farmers and kitchens sell their own food to you, community food groups receive donations, and independent drivers deliver. These terms explain who is responsible for what. By creating an account you agree to them.
        </p>
      }
    >
      <Section title="1. Who we are">
        <p>FarmNomad is run from Lancashire, United Kingdom. You can reach us at <Email />. Our company details will appear here once registered.</p>
      </Section>
      <Section title="2. Your account">
        <ul>
          <li>You must be 18 or over and give accurate details, including a real delivery address.</li>
          <li>Keep your password private. You are responsible for what happens under your account.</li>
          <li>We may suspend an account that breaks these terms, puts people at risk or is used for fraud.</li>
        </ul>
      </Section>
      <Section title="3. Buying food">
        <ul>
          <li>The farm or kitchen is the seller and is responsible for the food: its quality, labelling, allergen information and safety.</li>
          <li>FarmNomad takes payment on the seller&apos;s behalf through Stripe. The price you pay, including any delivery fee, is shown before you pay.</li>
          <li>
            Food is perishable, so the usual 14-day right to cancel does not apply once it has been prepared or dispatched. You still have every right to food that is as described and safe. See{" "}
            <Link href="/refunds">Refunds and cancellations</Link>.
          </li>
          <li>Surplus deals may be close to, or past, their best-before date. They are labelled. Nothing past its use-by date is ever sold.</li>
        </ul>
      </Section>
      <Section title="4. Selling on FarmNomad (farmers and kitchens)">
        <ul>
          <li>You must be registered as a food business with your local authority where the law requires it, and follow food hygiene law.</li>
          <li>You must list accurately, including the 14 allergens where they apply, and the correct best-before or use-by date.</li>
          <li>You are paid through Stripe Connect, less any fees shown in your Earnings. You are responsible for your own tax.</li>
          <li>Pack orders as described, record what is in the box, and keep chilled food chilled until collection.</li>
        </ul>
      </Section>
      <Section title="5. Driving for FarmNomad">
        <ul>
          <li>Drivers are independent. You must hold a valid licence, the right to work in the UK, and insurance that covers delivering goods for payment (hire and reward).</li>
          <li>Only accept jobs your vehicle can carry safely, and keep chilled food cold.</li>
          <li>Take a photo when you deliver. It protects you and the buyer.</li>
        </ul>
      </Section>
      <Section title="6. Donations and food groups">
        <p>Donated food is given free to verified community food groups. Groups must store and hand it out safely and must not resell it.</p>
      </Section>
      <Section title="7. What you must not do">
        <ul>
          <li>Sell anything unsafe, illegal, mislabelled or past its use-by date.</li>
          <li>Take payment outside FarmNomad for an order placed on it.</li>
          <li>Harass anyone, or misuse other people&apos;s details.</li>
        </ul>
      </Section>
      <Section title="8. Our responsibility to you">
        <p>
          We work hard to keep FarmNomad running and safe, but sellers are responsible for their food and drivers for their driving. Nothing in these terms limits liability that the law does not allow us to limit, including for death or personal injury caused by negligence, or your rights under the Consumer Rights Act 2015.
        </p>
      </Section>
      <Section title="9. Changes and disputes">
        <p>
          We will tell you before these terms change in a way that matters. If something goes wrong, contact <Email /> first and we will try to put it right. These terms are governed by the law of England and Wales.
        </p>
      </Section>
    </LegalPage>
  );
}
