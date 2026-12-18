import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/shared/LegalPage";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy | PixelMart",
  description: "What PixelMart collects, why, and who else handles it.",
};

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy Policy"
      updated={SITE.lastUpdated}
      intro={
        <p>
          PixelMart is a student project built as a full-stack marketplace. We collect only what the site needs to work,
          and we never sell your data. Payments run in Stripe&apos;s test mode, so no real money changes hands.
        </p>
      }
      sections={[
        {
          id: "what-we-collect",
          title: "What we collect",
          body: (
            <ul>
              <li>
                <strong>Account details:</strong> your name, email address and password (stored as a secure hash, never in
                plain text). If you sign in with Google, we receive your name, email and profile photo from Google.
              </li>
              <li>
                <strong>Profile details you choose to add:</strong> photo, phone number and bio.
              </li>
              <li>
                <strong>Seller details:</strong> store name, description, portfolio link and the categories you sell in.
              </li>
              <li>
                <strong>Activity:</strong> orders, downloads, reviews and products you list.
              </li>
            </ul>
          ),
        },
        {
          id: "how-we-use-it",
          title: "How we use it",
          body: (
            <ul>
              <li>To run your account, process orders and give you access to the files you bought.</li>
              <li>To show sellers their sales and earnings, and admins the information they need to moderate.</li>
              <li>To keep the marketplace safe, for example by blocking accounts that break the rules.</li>
            </ul>
          ),
        },
        {
          id: "payments",
          title: "Payments",
          body: (
            <p>
              Card payments are handled entirely by <strong>Stripe</strong>. Your card number never reaches our servers.
              We only store the transaction ID, amount, status and the card brand Stripe reports back, so we can show your
              order history.
            </p>
          ),
        },
        {
          id: "files-and-images",
          title: "Product files and images",
          body: (
            <p>
              Product files are kept in a private <strong>Supabase</strong> storage bucket. Buyers get a download link
              that expires after 60 seconds, so files can&apos;t be shared with a permanent link. Product and profile images
              are hosted on <strong>ImgBB</strong>.
            </p>
          ),
        },
        {
          id: "ai-assistant",
          title: "AI shopping assistant",
          body: (
            <p>
              When you use the assistant, the text you type and a list of public product details are sent to Google&apos;s{" "}
              <strong>Gemini API</strong> to pick recommendations. We don&apos;t send your name, email or any account
              information with it. Please don&apos;t type personal details into the assistant.
            </p>
          ),
        },
        {
          id: "cookies",
          title: "Cookies",
          body: (
            <p>
              We use a single essential cookie to keep you signed in. Your cart is saved in your browser&apos;s local
              storage. We don&apos;t use advertising or tracking cookies.
            </p>
          ),
        },
        {
          id: "your-choices",
          title: "Your choices",
          body: (
            <p>
              You can update your name, photo, phone and bio from your dashboard at any time. To delete your account or
              get a copy of your data, email us at <a className="text-primary hover:underline" href={`mailto:${SITE.email}`}>{SITE.email}</a>.
            </p>
          ),
        },
        {
          id: "contact",
          title: "Contact",
          body: (
            <p>
              Questions about this policy? <Link className="text-primary hover:underline" href="/contact">Get in touch</Link>.
            </p>
          ),
        },
      ]}
    />
  );
}