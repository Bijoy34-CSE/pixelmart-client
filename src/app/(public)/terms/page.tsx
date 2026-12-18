import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/shared/LegalPage";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Service | PixelMart",
  description: "The rules for buying and selling on PixelMart.",
};

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms of Service"
      updated={SITE.lastUpdated}
      intro={
        <p>
          These terms explain how buying and selling works on PixelMart. PixelMart is a student project and payments run
          in Stripe&apos;s test mode, but the rules below are enforced on the site exactly as written.
        </p>
      }
      sections={[
        {
          id: "accounts",
          title: "Your account",
          body: (
            <ul>
              <li>Every new account starts as a buyer. You&apos;re responsible for keeping your password safe.</li>
              <li>Roles can only be changed by an admin. Trying to change your own role is not allowed.</li>
              <li>We may block accounts that break these terms. Blocked accounts are signed out and can&apos;t log in.</li>
            </ul>
          ),
        },
        {
          id: "buying",
          title: "Buying products",
          body: (
            <ul>
              <li>
                When you buy a product you get a <strong>personal license</strong> to use it in your own and your
                clients&apos; projects. You may not resell or redistribute the original files.
              </li>
              <li>Purchases stay in your library, including future updates the seller releases.</li>
              <li>
                Because files are delivered instantly, sales are final. If a file is broken or not as described, contact
                us and we&apos;ll work it out with the seller.
              </li>
            </ul>
          ),
        },
        {
          id: "selling",
          title: "Selling on PixelMart",
          body: (
            <ul>
              <li>Anyone can apply to sell. An admin reviews each application before seller features unlock.</li>
              <li>Every product is reviewed before it goes live. Admins may reject a product and will tell you why.</li>
              <li>
                PixelMart keeps a <strong>10% commission</strong> on each sale. You earn the remaining 90%.
              </li>
              <li>You may only upload work you own or have the rights to sell.</li>
              <li>Products that have been sold are archived rather than deleted, so buyers keep their downloads.</li>
            </ul>
          ),
        },
        {
          id: "reviews",
          title: "Reviews",
          body: (
            <ul>
              <li>Only buyers who purchased a product can review it, once per product. Sellers can&apos;t review their own work.</li>
              <li>Reviews must be honest and about the product. Admins may remove reviews that are abusive, off-topic or share personal details.</li>
            </ul>
          ),
        },
        {
          id: "not-allowed",
          title: "What isn't allowed",
          body: (
            <ul>
              <li>Uploading malware, stolen work or files that don&apos;t match the listing.</li>
              <li>Harassment, spam or misleading information.</li>
              <li>Trying to bypass payments, downloads or access controls.</li>
            </ul>
          ),
        },
        {
          id: "changes",
          title: "Changes and contact",
          body: (
            <p>
              We may update these terms as the project grows. The date at the top always shows the latest version. Read our{" "}
              <Link className="text-primary hover:underline" href="/privacy">Privacy Policy</Link> or{" "}
              <Link className="text-primary hover:underline" href="/contact">contact us</Link> with any questions.
            </p>
          ),
        },
      ]}
    />
  );
}