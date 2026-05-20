import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Community Guidelines - Plextoria",
};

export default function GuidelinesPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-12 w-full">
      <h1 className="text-[22px] font-semibold text-[#e8e6f0] mb-1">Community Guidelines</h1>
      <p className="text-[12px] text-[#6a6780] mb-8">Last updated: May 20, 2026</p>

      <div className="flex flex-col gap-6 text-[13px] text-[#9490b0] leading-relaxed">
        <section>
          <h2 className="text-[15px] font-medium text-[#e8e6f0] mb-2">Be respectful.</h2>
          <p>Treat other players the way you want to be treated. Harassment, bullying, hate speech, and targeted abuse will not be tolerated. This includes in games, private messages, profiles, and game descriptions.</p>
        </section>

        <section>
          <h2 className="text-[15px] font-medium text-[#e8e6f0] mb-2">Keep it appropriate.</h2>
          <p>Plextoria is a 13+ platform. Sexual content, graphic violence, and content that is otherwise inappropriate for a general audience is not allowed anywhere on the platform.</p>
        </section>

        <section>
          <h2 className="text-[15px] font-medium text-[#e8e6f0] mb-2">Don't cheat or exploit.</h2>
          <p>Using exploits, cheats, or unauthorized modifications to gain an unfair advantage in games is prohibited. Attempting to disrupt or crash game servers is prohibited.</p>
        </section>

        <section>
          <h2 className="text-[15px] font-medium text-[#e8e6f0] mb-2">Don't scam or deceive.</h2>
          <p>Misleading other users, publishing games with false descriptions, or attempting to deceive users for personal gain will result in account action.</p>
        </section>

        <section>
          <h2 className="text-[15px] font-medium text-[#e8e6f0] mb-2">Protect your privacy and others'.</h2>
          <p>Do not share your personal information publicly, and do not share or expose the personal information of others without their consent.</p>
        </section>

        <section>
          <h2 className="text-[15px] font-medium text-[#e8e6f0] mb-2">Don't evade bans.</h2>
          <p>Creating new accounts to evade a suspension or ban will result in all accounts being permanently terminated.</p>
        </section>

        <section>
          <h2 className="text-[15px] font-medium text-[#e8e6f0] mb-2">Respect intellectual property.</h2>
          <p>Do not upload or publish content that you do not own or have permission to use.</p>
        </section>

        <section>
          <h2 className="text-[15px] font-medium text-[#e8e6f0] mb-2">Report, don't retaliate.</h2>
          <p>If someone is breaking the rules, use the report button. Do not take matters into your own hands.</p>
        </section>

        <div className="border-t border-[#2d2b3e] pt-6">
          <h2 className="text-[15px] font-medium text-[#e8e6f0] mb-2">Enforcement</h2>
          <p className="mb-2">Violations of these guidelines may result in content removal, a temporary suspension, or a permanent ban depending on the severity and frequency of the violation. Serious violations such as sharing illegal content, sexually explicit content involving minors, or credible threats of violence will result in an immediate permanent ban and may be reported to relevant authorities.</p>
          <p>If you believe an action was taken against your account in error, you may appeal at <a href="/support" className="text-[#f97316] hover:underline">plextoria.com/support</a>.</p>
        </div>
      </div>
    </div>
  );
}
