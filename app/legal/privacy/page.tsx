import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy - Plextoria",
};

export default function PrivacyPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-12 w-full">
      <h1 className="text-[22px] font-semibold text-[#e8e6f0] mb-1">Privacy Policy</h1>
      <p className="text-[12px] text-[#6a6780] mb-8">Last updated: May 20, 2026</p>

      <div className="flex flex-col gap-6 text-[13px] text-[#9490b0] leading-relaxed">
        <section>
          <h2 className="text-[15px] font-medium text-[#e8e6f0] mb-2">1. Introduction</h2>
          <p>Plextoria ("we," "us," or "our") operates plextoria.com (the "Service"). This Privacy Policy explains what information we collect, how we use it, and your rights regarding that information.</p>
          <p className="mt-2">By using the Service, you agree to the collection and use of information in accordance with this policy.</p>
        </section>

        <section>
          <h2 className="text-[15px] font-medium text-[#e8e6f0] mb-2">2. Age Requirements</h2>
          <p>The Service is intended for users aged 13 and older. We do not knowingly collect personal information from anyone under the age of 13. If we discover that a user is under 13, their account will be permanently banned and their data will be deleted. If you believe a user under 13 is using the Service, please contact us at <a href="mailto:abuse@plextoria.com" className="text-[#f97316] hover:underline">abuse@plextoria.com</a>.</p>
        </section>

        <section>
          <h2 className="text-[15px] font-medium text-[#e8e6f0] mb-2">3. Information We Collect</h2>
          <p className="mb-2">When you use Plextoria, we collect the following information:</p>
          <ul className="flex flex-col gap-2 pl-4">
            <li><span className="text-[#e8e6f0] font-medium">Account information</span> - your username, email address, and Discord account ID, provided when you sign in via Discord OAuth.</li>
            <li><span className="text-[#e8e6f0] font-medium">Profile information</span> - your bio, location, and avatar, which you provide voluntarily.</li>
            <li><span className="text-[#e8e6f0] font-medium">Gameplay data</span> - your in-game statistics, badges, playtime, and Plexstar balance.</li>
            <li><span className="text-[#e8e6f0] font-medium">User content</span> - games you publish, reviews you write, and private messages you send.</li>
            <li><span className="text-[#e8e6f0] font-medium">Support data</span> - support tickets and messages you submit to our team.</li>
            <li><span className="text-[#e8e6f0] font-medium">Technical data</span> - server logs, which may include your IP address and browser information.</li>
          </ul>
          <p className="mt-2">We do not collect payment information directly. All payments are processed by Stripe. Please refer to Stripe's Privacy Policy for information on how they handle your payment data.</p>
        </section>

        <section>
          <h2 className="text-[15px] font-medium text-[#e8e6f0] mb-2">4. How We Use Your Information</h2>
          <p className="mb-2">We use the information we collect to:</p>
          <ul className="flex flex-col gap-1 pl-4">
            <li>Provide and operate the Service</li>
            <li>Manage your account and authenticate you</li>
            <li>Display your profile and gameplay statistics</li>
            <li>Process reports and moderation actions</li>
            <li>Respond to support requests</li>
            <li>Enforce our Terms of Service and Community Guidelines</li>
            <li>Maintain the security and integrity of the Service</li>
          </ul>
          <p className="mt-2">We do not sell your personal information to third parties. We do not serve advertisements.</p>
        </section>

        <section>
          <h2 className="text-[15px] font-medium text-[#e8e6f0] mb-2">5. Private Messages</h2>
          <p>Private messages between users are stored on our servers. Messages are not end-to-end encrypted and may be reviewed by Plextoria staff for moderation purposes. Do not share sensitive personal information via private messages.</p>
        </section>

        <section>
          <h2 className="text-[15px] font-medium text-[#e8e6f0] mb-2">6. Data Sharing</h2>
          <p className="mb-2">We do not sell or share your personal information with third parties except in the following circumstances:</p>
          <ul className="flex flex-col gap-2 pl-4">
            <li><span className="text-[#e8e6f0] font-medium">Service providers</span> - we use Stripe for payment processing. Data shared with Stripe is governed by their own privacy policy.</li>
            <li><span className="text-[#e8e6f0] font-medium">Legal requirements</span> - we may disclose your information if required to do so by law or in response to a valid legal request.</li>
            <li><span className="text-[#e8e6f0] font-medium">Safety</span> - we may disclose information if we believe it is necessary to prevent harm to a user or the public.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-[15px] font-medium text-[#e8e6f0] mb-2">7. Data Retention</h2>
          <p>We retain your account data for as long as your account is active. If you wish to have your account and associated data deleted, contact us by submitting a support ticket at plextoria.com/support. We will process deletion requests within 30 days.</p>
        </section>

        <section>
          <h2 className="text-[15px] font-medium text-[#e8e6f0] mb-2">8. Security</h2>
          <p>We take reasonable measures to protect your information. However, no method of transmission over the internet is completely secure, and we cannot guarantee absolute security.</p>
        </section>

        <section>
          <h2 className="text-[15px] font-medium text-[#e8e6f0] mb-2">9. Changes to This Policy</h2>
          <p>We may update this Privacy Policy from time to time. We will notify users of significant changes via the Service. Your continued use of the Service after changes are posted constitutes your acceptance of the updated policy.</p>
        </section>

        <section>
          <h2 className="text-[15px] font-medium text-[#e8e6f0] mb-2">10. Contact</h2>
          <p>If you have questions about this Privacy Policy, please contact us by submitting a support ticket at <a href="/support" className="text-[#f97316] hover:underline">plextoria.com/support</a>. To report a user you believe to be under 13, contact <a href="mailto:abuse@plextoria.com" className="text-[#f97316] hover:underline">abuse@plextoria.com</a>.</p>
        </section>
      </div>
    </div>
  );
}
