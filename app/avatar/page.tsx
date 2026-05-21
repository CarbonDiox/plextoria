import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { SkinEditor } from "@/components/SkinEditor";

export default async function AvatarPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/api/auth/signin");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      skinData: true,
      inventory: {
        include: {
          item: {
            select: {
              id: true,
              name: true,
              category: true,
              skinOverlay: true,
            },
          },
        },
      },
    },
  });

  const inventoryItems = (user?.inventory ?? []).map(inv => ({
    id: inv.item.id,
    name: inv.item.name,
    category: inv.item.category as string,
    skinOverlay: inv.item.skinOverlay,
    isEquipped: inv.isEquipped,
  }));

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 w-full">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-[16px] font-medium text-[#e8e6f0]">Avatar Editor</h1>
      </div>
      <SkinEditor
        initialSkinData={user?.skinData ?? null}
        inventoryItems={inventoryItems}
      />
    </div>
  );
}
