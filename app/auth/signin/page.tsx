import { signIn } from "@/auth";
import { redirect } from "next/navigation";
import { auth } from "@/auth";

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const session = await auth();
  if (session) redirect("/");

  const { callbackUrl } = await searchParams;

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8 gap-3">
          <img src="/plextoria-logo.png" alt="Plextoria" className="h-16 w-auto" />
          <p className="text-[#9490b0] text-sm text-center">
            Sign in to build, play, and explore worlds.
          </p>
        </div>

        <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-6 flex flex-col gap-4">
          <form
            action={async () => {
              "use server";
              await signIn("discord", { redirectTo: callbackUrl ?? "/" });
            }}
          >
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-3 bg-[#5865f2] hover:bg-[#4752c4] transition-colors text-white font-medium text-sm py-2.5 px-4 rounded-lg"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z" />
              </svg>
              Continue with Discord
            </button>
          </form>

          <a
            href="https://plextoria.com/blog/why-we-use-discord-login"
            className="text-[11px] text-[#6a6780] hover:text-[#9490b0] transition-colors text-center w-full block"
          >
            Why do I have to use Discord?
          </a>

          <p className="text-[11px] text-[#6a6780] text-center leading-relaxed">
            By signing in, you agree to our{" "}
            <a href="/legal/terms" className="text-[#9490b0] hover:text-[#e8e6f0] transition-colors">
              Terms of Service
            </a>{" "}
            and{" "}
            <a href="/legal/privacy" className="text-[#9490b0] hover:text-[#e8e6f0] transition-colors">
              Privacy Policy
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}

