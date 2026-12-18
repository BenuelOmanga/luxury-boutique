import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Notice",
  description: `How ${site.name} collects, uses and protects your personal data under Kenya's Data Protection Act, 2019.`,
};

const updated = "18 December 2026";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="font-display text-2xl">{title}</h2>
      <div className="mt-3 space-y-3 text-sm leading-relaxed text-ink/80">{children}</div>
    </section>
  );
}

export default function PrivacyPage() {
  const { contacts, location } = site;
  return (
    <article className="mx-auto max-w-3xl px-5 py-16 sm:px-8">
      <p className="text-[11px] uppercase tracking-[0.3em] text-gold">Your data, your rights</p>
      <h1 className="mt-3 font-display text-4xl sm:text-5xl">Privacy Notice</h1>
      <p className="mt-3 text-sm text-stone">Last updated {updated}</p>

      {!site.contactsAreReal && (
        <p className="mt-6 border border-wine/30 bg-wine/5 p-4 text-sm text-wine">
          This website is a portfolio demonstration. Payments are simulated (no real money moves) and the business details shown are
          imaginary. Before real customers use it, the business owner will register with the Office of the Data
          Protection Commissioner and publish this notice with their real details.
        </p>
      )}

      <Section title="1. Who we are">
        <p>
          {site.name} (&ldquo;we&rdquo;) runs this website and is the <strong>data controller</strong> for the personal data
          described here, under Kenya&apos;s Data Protection Act, 2019 and its Regulations. You can reach us at{" "}
          {contacts.email}, on {contacts.phoneDisplay}, or at {location.line1}, {location.line2}, {location.city}.
        </p>
      </Section>

      <Section title="2. What we collect">
        <ul className="list-disc space-y-1 pl-5">
          <li><strong>When you order:</strong> your name, email address, mobile number, delivery address (if we deliver), and what you bought.</li>
          <li><strong>When you ask to be told a piece is back:</strong> your email address and the item.</li>
          <li><strong>When you sign up for updates:</strong> your email address and/or WhatsApp number, and when you agreed.</li>
          <li><strong>Payments:</strong> handled by Paystack on its own secure page. We receive only the payment result, method (for example &ldquo;M-Pesa&rdquo; or &ldquo;card&rdquo;) and a reference. We never see or store your card number, M-Pesa PIN or bank details.</li>
          <li><strong>Your shopping bag</strong> is kept only in your own browser until you check out.</li>
        </ul>
        <p>We do not collect sensitive personal data, and the shop is not intended for children under 18.</p>
      </Section>

      <Section title="3. Why we use it, and our legal basis">
        <ul className="list-disc space-y-1 pl-5">
          <li>To take payment, prepare and deliver your order, and contact you about it (performing our contract with you).</li>
          <li>To keep sales and tax records (a legal obligation).</li>
          <li>To email you when an item is back in stock, only because you asked us to (your consent, which you can withdraw at any time).</li>
          <li>To send news about new arrivals, offers and events by email or WhatsApp, only if you ticked the sign-up box (your consent). Every message tells you how to stop them, or just reply STOP.</li>
          <li>To keep the website and payments secure and prevent fraud (our legitimate interests).</li>
        </ul>
        <p>We do not sell your data and we do not send marketing messages unless you agree to receive them.</p>
      </Section>

      <Section title="4. Who we share it with">
        <p>Only with service providers who help us run the shop, under contracts that require them to protect it:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li><strong>Paystack</strong> (payments, including M-Pesa, Airtel Money, Visa, Mastercard and Apple Pay).</li>
          <li><strong>Supabase</strong> (our secure database, hosted in Frankfurt, Germany).</li>
          <li><strong>Vercel</strong> (website hosting).</li>
          <li>Our delivery rider or courier, who receives only your name, phone number and delivery address.</li>
        </ul>
        <p>
          Some of these providers store data outside Kenya. We only use providers that give appropriate safeguards for
          your data, as required by sections 48 to 50 of the Act. We may also share data when the law requires it.
        </p>
      </Section>

      <Section title="5. How long we keep it">
        <ul className="list-disc space-y-1 pl-5">
          <li>Order and payment records: 5 years, as Kenyan tax law requires. You may ask us to remove your contact details sooner; we then keep only the anonymous sale record.</li>
          <li>&ldquo;Notify me&rdquo; emails: until we have told you the item is back, or 12 months, whichever is sooner.</li>
          <li>Updates sign-up: until you unsubscribe. We remove you as soon as you ask.</li>
          <li>Unpaid (abandoned) checkouts: deleted after 90 days.</li>
        </ul>
      </Section>

      <Section title="6. Your rights">
        <p>Under the Data Protection Act you have the right to:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>be told how your data is used (this notice);</li>
          <li>see a copy of the personal data we hold about you;</li>
          <li>have wrong or incomplete data corrected;</li>
          <li>have your data deleted, unless we must keep it by law;</li>
          <li>object to or restrict how we use it, and withdraw consent at any time;</li>
          <li>receive your data in a portable format.</li>
        </ul>
        <p>
          To use any of these rights, contact us at {contacts.email} or {contacts.phoneDisplay}. We will reply within
          7 days at no cost. If you are unhappy with our answer you can complain to the{" "}
          <a href="https://www.odpc.go.ke" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
            Office of the Data Protection Commissioner
          </a>.
        </p>
      </Section>

      <Section title="7. How we protect it">
        <p>
          All connections to this website are encrypted (HTTPS). Customer details can only be seen by the boutique
          owner after signing in, and our database blocks everyone else. Secret keys are stored only on our hosting
          provider, never in our code. If a data breach ever puts your data at risk, we will tell you and the Data
          Commissioner as the Act requires.
        </p>
      </Section>

      <Section title="8. Cookies and similar technology">
        <p>
          We do not use advertising or tracking cookies. Your shopping bag is saved in your browser&apos;s own storage, and
          the shop manager uses a sign-in cookie. Paystack may use its own cookies on its payment page.
        </p>
      </Section>

      <Section title="9. Changes">
        <p>If we change this notice we will update the date at the top of this page.</p>
      </Section>
    </article>
  );
}
