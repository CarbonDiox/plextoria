import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

export default async function WalletPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/api/auth/signin");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { plexstarBalance: true },
  });

  const transactions = await prisma.plexstarTransaction.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  const packages = [
    { stars: "400", price: "$4.99", note: "Good for a few shop items" },
    { stars: "1,000", price: "$9.99", note: "Most players choose this", popular: true },
    { stars: "2,200", price: "$19.99", note: "Best value — save 10%" },
    { stars: "5,000", price: "$39.99", note: "For the dedicated player" },
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 w-full">
      {/* Balance */}
      <div className="bg-[#2d1a0a] border border-[#f9731640] rounded-xl p-6 text-center mb-6">
        <div className="text-[11px] text-[#9490b0] uppercase tracking-widest mb-2">
          Current balance
        </div>
        <div className="text-[36px] font-medium text-[#f97316]">
          ✦ {user?.plexstarBalance ?? 0}
        </div>
        <div className="text-[11px] text-[#9490b0] mt-1">Plexstars</div>
      </div>

      {/* Purchase packages */}
      <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-3">
        Purchase Plexstars
      </div>
      <div className="flex flex-col gap-2 mb-6">
        {packages.map((pkg) => (
          <div
            key={pkg.stars}
            className={`bg-[#0d0d12] rounded-xl p-3 flex items-center gap-3 cursor-pointer hover:border-[#4a4860] transition-colors border ${
              pkg.popular ? "border-[#f9731655]" : "border-[#2d2b3e]"
            }`}
          >
            <div className="w-10 h-10 rounded-lg bg-[#2d1a0a] flex items-center justify-center text-[#f97316] text-lg flex-shrink-0">
              ✦
            </div>
            <div className="flex-1">
              <div className="text-[13px] font-medium text-[#e8e6f0]">
                ✦ {pkg.stars} Plexstars
                {pkg.popular && (
                  <span className="ml-2 bg-[#f97316] text-white text-[8px] px-1.5 py-0.5 rounded">
                    POPULAR
                  </span>
                )}
              </div>
              <div className="text-[11px] text-[#9490b0]">{pkg.note}</div>
            </div>
            <button className="bg-[#f97316] text-white text-[11px] font-medium px-3 py-1.5 rounded-lg flex-shrink-0">
              {pkg.price}
            </button>
          </div>
        ))}
      </div>

      {/* Transaction history */}
      <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-3">
        Earn history
      </div>
      <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl overflow-hidden">
        {transactions.length === 0 ? (
          <div className="p-4 text-[12px] text-[#6a6780] text-center">
            No transactions yet.
          </div>
        ) : (
          transactions.map((tx) => (
            <div
              key={tx.id}
              className="flex items-center gap-3 px-4 py-3 border-b border-[#2d2b3e] last:border-b-0"
            >
              <div className="flex-1">
                <div className="text-[12px] font-medium text-[#e8e6f0]">
                  {tx.note ?? tx.type}
                </div>
                <div className="text-[10px] text-[#9490b0]">
                  {new Date(tx.createdAt).toLocaleDateString()}
                </div>
              </div>
              <span
                className={`text-[12px] font-medium ${
                  tx.amount > 0 ? "text-[#22c55e]" : "text-[#e24b4a]"
                }`}
              >
                {tx.amount > 0 ? "+" : ""}
                {tx.amount} ✦
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
