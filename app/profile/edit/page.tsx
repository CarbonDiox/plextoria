import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { EditProfileForm } from "@/components/EditProfileForm";

export default async function EditProfilePage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/api/auth/signin");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { username: true, bio: true, location: true },
  });

  if (!user) redirect("/api/auth/signin");

  return (
    <div className="max-w-xl mx-auto px-4 py-6 w-full">
      <h1 className="text-[16px] font-medium text-[#e8e6f0] mb-6">Edit profile</h1>
      <EditProfileForm user={user} />
    </div>
  );
}
