import type { Metadata } from "next";
import { CookieChoice } from "@/components/site/CookieBanner";
import { LegalPage, Section } from "@/components/site/LegalPage";

export const metadata: Metadata = { title: "Cookies | FarmNomad", description: "What FarmNomad stores in your browser, and how to change your choice." };

export default function Cookies() {
  return (
    <LegalPage
      title="Cookies"
      updated="5 December 2026"
      intro={<p>FarmNomad stores a few things in your browser to work at all, and only asks before storing anything else.</p>}
    >
      <Section title="Always on: needed to work">
        <ul>
          <li><strong>Sign-in:</strong> keeps you signed in on this device.</li>
          <li><strong>Your settings:</strong> light or dark theme, and small conveniences like the last tab you used.</li>
          <li><strong>Offline support:</strong> the app saves its own files so it opens quickly and works on a weak signal.</li>
        </ul>
        <p>These are strictly necessary, so the law doesn&apos;t require us to ask. They are never used to track you.</p>
      </Section>
      <Section title="Only if you say yes: analytics">
        <p>Privacy-friendly analytics count which pages are used and where people get stuck, so we can fix them. They don&apos;t follow you to other sites and we never sell the data.</p>
        <CookieChoice />
      </Section>
    </LegalPage>
  );
}
