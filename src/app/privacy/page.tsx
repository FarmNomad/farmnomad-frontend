import type { Metadata } from "next";
import Link from "next/link";
import { Email, LegalPage, Section } from "@/components/site/LegalPage";

export const metadata: Metadata = { title: "Privacy policy | FarmNomad", description: "What FarmNomad collects about you, why, who it is shared with, and your rights under UK GDPR." };

export default function Privacy() {
  return (
    <LegalPage
      title="Privacy policy"
      updated="5 December 2026"
      intro={<p>We collect what we need to get food from farms to you, and nothing for advertising. This explains what that is and the choices you have under UK data protection law (UK GDPR and the Data Protection Act 2018).</p>}
    >
      <Section title="Who is responsible">
        <p>FarmNomad is the controller of your personal data. Contact us about privacy at <Email />.</p>
      </Section>
      <Section title="What we collect">
        <ul>
          <li><strong>Account:</strong> name, email, phone, password (stored scrambled), role and profile photo.</li>
          <li><strong>Addresses:</strong> your delivery address, or your farm or kitchen address.</li>
          <li><strong>Orders:</strong> what you bought or sold, prices, delivery details, messages and delivery photos.</li>
          <li><strong>Business checks:</strong> for sellers, food business registration; for drivers, vehicle, licence and insurance details.</li>
          <li><strong>Payments:</strong> handled by Stripe. We never see or store your full card number.</li>
          <li><strong>Use of the app:</strong> only if you allow analytics cookies. See <Link href="/cookies">Cookies</Link>.</li>
        </ul>
      </Section>
      <Section title="Why we use it">
        <ul>
          <li>To run your account and deliver orders (performing our contract with you).</li>
          <li>To keep tax and accounting records (a legal obligation).</li>
          <li>To check sellers and drivers, prevent fraud and keep food safe (legitimate interests and legal obligations).</li>
          <li>To understand how the app is used and improve it, only with your consent.</li>
        </ul>
      </Section>
      <Section title="Who we share it with">
        <ul>
          <li>The farm, kitchen and driver on your order see your name and delivery address, and only for that order.</li>
          <li>Stripe processes payments and seller payouts.</li>
          <li>Our hosting and image providers store data on our behalf under contract.</li>
          <li>Postcode lookups use the free postcodes.io service: only the postcode is sent.</li>
          <li>Authorities, when the law requires it.</li>
        </ul>
        <p>We never sell your data.</p>
      </Section>
      <Section title="How long we keep it">
        <p>Order and payment records are kept for six years for HMRC. Everything else is deleted, or made anonymous, when you delete your account, unless we need it to settle a dispute.</p>
      </Section>
      <Section title="Your rights">
        <p>You can ask to see, correct, download or delete your data, or object to how we use it. Delete your account from your Profile, or email <Email />. You can also complain to the Information Commissioner&apos;s Office at ico.org.uk.</p>
      </Section>
    </LegalPage>
  );
}
