import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service - Plextoria",
};

export default function TermsPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-12 w-full">
      <h1 className="text-[22px] font-semibold text-[#e8e6f0] mb-1">Terms of Service</h1>
      <p className="text-[12px] text-[#6a6780] mb-8">Last updated: May 20, 2026</p>

      <div className="flex flex-col gap-6 text-[13px] text-[#9490b0] leading-relaxed">
        <section>
          <h2 className="text-[15px] font-medium text-[#e8e6f0] mb-2">1. Acceptance of Terms</h2>
          <p>By accessing or using Plextoria ("the Service"), you agree to be bound by these Terms of Service. If you do not agree to these terms, do not use the Service. These terms are governed by the laws of the State of Florida, USA.</p>
        </section>

        <section>
          <h2 className="text-[15px] font-medium text-[#e8e6f0] mb-2">2. Eligibility</h2>
          <p>You must be at least 13 years old to use the Service. By using the Service, you represent that you are 13 or older. If we discover that a user is under 13, their account will be permanently terminated and their data deleted. Users who misrepresent their age are subject to permanent suspension.</p>
        </section>

        <section>
          <h2 className="text-[15px] font-medium text-[#e8e6f0] mb-2">3. Accounts</h2>
          <p className="mb-2">You are responsible for your account and all activity that occurs under it. You agree to:</p>
          <ul className="flex flex-col gap-1 pl-4">
            <li>Provide accurate information when creating your account</li>
            <li>Keep your account credentials secure</li>
            <li>Not share your account with others</li>
            <li>Not create multiple accounts to evade bans or restrictions</li>
            <li>Notify us immediately if you believe your account has been compromised</li>
          </ul>
          <p className="mt-2">We reserve the right to suspend or terminate accounts at our discretion, with or without notice, for violations of these terms.</p>
        </section>

        <section>
          <h2 className="text-[15px] font-medium text-[#e8e6f0] mb-2">4. User Content</h2>
          <p className="mb-2">You retain ownership of content you create and publish on Plextoria. By publishing content, you grant Plextoria a non-exclusive, royalty-free license to display and distribute that content as part of the Service.</p>
          <p className="mt-2">You are solely responsible for the content you publish. You agree not to publish content that:</p>
          <ul className="flex flex-col gap-2 pl-4 mt-2">
            <li>Violates any applicable law or regulation</li>
            <li>Infringes the intellectual property rights of others</li>
            <li>Is sexually explicit, violent, or otherwise inappropriate for a 13+ audience</li>
            <li>Harasses, threatens, or demeans other users</li>
            <li>Contains malware, exploits, or malicious code</li>
            <li>Is deceptive, misleading, or fraudulent</li>
          </ul>
        </section>

        <section>
          <h2 className="text-[15px] font-medium text-[#e8e6f0] mb-2">5. Virtual Currency and Purchases</h2>
          <p className="mb-2">Plextoria uses a virtual currency called Plexstars (✦). Plexstars have no real-world monetary value and cannot be exchanged for cash. All purchases of memberships or virtual items are final and non-refundable except where required by law.</p>
          <p className="mt-2">We reserve the right to modify, suspend, or discontinue virtual currency, items, or memberships at any time. We are not liable for any loss of virtual items or currency resulting from account suspension or termination due to violations of these terms.</p>
        </section>

        <section>
          <h2 className="text-[15px] font-medium text-[#e8e6f0] mb-2">6. Moderation and Bans</h2>
          <p className="mb-2">We reserve the right to moderate, remove, or restrict any content or account that violates these terms or our Community Guidelines. Enforcement actions may include:</p>
          <ul className="flex flex-col gap-1 pl-4">
            <li>Content removal</li>
            <li>Temporary suspension</li>
            <li>Permanent account termination</li>
            <li>IP-based restrictions</li>
          </ul>
          <p className="mt-2">If you believe a moderation action was taken in error, you may appeal by submitting a support ticket at plextoria.com/support.</p>
        </section>

        <section>
          <h2 className="text-[15px] font-medium text-[#e8e6f0] mb-2">7. Disclaimer of Warranties</h2>
          <p>The Service is provided "as is" without warranties of any kind, express or implied. We do not warrant that the Service will be uninterrupted, error-free, or free of harmful components. Your use of the Service is at your own risk.</p>
        </section>

        <section>
          <h2 className="text-[15px] font-medium text-[#e8e6f0] mb-2">8. Limitation of Liability</h2>
          <p>To the fullest extent permitted by law, Plextoria and its operators shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of the Service. Our total liability to you for any claims arising from these terms shall not exceed the amount you paid us in the 12 months preceding the claim.</p>
        </section>

        <section>
          <h2 className="text-[15px] font-medium text-[#e8e6f0] mb-2">9. Changes to These Terms</h2>
          <p>We may update these Terms of Service from time to time. We will notify users of significant changes via the Service. Your continued use of the Service after changes are posted constitutes your acceptance of the updated terms.</p>
        </section>

        <section>
          <h2 className="text-[15px] font-medium text-[#e8e6f0] mb-2">10. Contact</h2>
          <p>If you have questions about these Terms of Service, please contact us by submitting a support ticket at <a href="/support" className="text-[#f97316] hover:underline">plextoria.com/support</a>.</p>
        </section>
      </div>
    </div>
  );
}
