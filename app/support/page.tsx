import { auth } from "@/auth";
import { SupportForm } from "@/components/SupportForm";

export default async function SupportPage() {
  const session = await auth();
  const isLoggedIn = !!session?.user?.id;

  return (
    <div className="max-w-xl mx-auto px-4 py-12 w-full">
      <h1 className="text-[22px] font-semibold text-[#e8e6f0] mb-1">Contact Support</h1>
      <p className="text-[13px] text-[#9490b0] mb-8">
        Have an issue with your account or found a bug? We're here to help.
      </p>
      <SupportForm isLoggedIn={isLoggedIn} />
    </div>
  );
}