export default function MembersPage() {
  const tiers = [
    {
      name: "Builders Club",
      price: "$2.99",
      lifetime: "$29",
      color: "#378add",
      bg: "#0c1c34",
      border: "#378add55",
      perks: [
        "✦ 50 Plexstars daily",
        "Publish up to 3 worlds",
        "Upload up to 3 mods per world",
        "Builders Club badge on profile and in Discord",
        "Blue username",
      ],
    },
    {
      name: "Turbo Builders Club",
      price: "$5.99",
      lifetime: "$49",
      color: "#ba7517",
      bg: "#2a1a00",
      border: "#ba751755",
      perks: [
        "✦ 100 Plexstars daily",
        "Publish up to 5 worlds",
        "Upload up to 5 mods per world",
        "Turbo Builders Club badge on profile and in Discord",
        "Gold username",
        "/sethome and /home commands",
      ],
    },
    {
      name: "Outrageous Builders Club",
      price: "$9.99",
      lifetime: "$79",
      color: "#7f77dd",
      bg: "#0e0c20",
      border: "#534ab755",
      best: true,
      perks: [
        "✦ 200 Plexstars daily",
        "Publish unlimited worlds",
        "Upload up to 7 mods per world",
        "Outrageous Builders Club badge on profile and in Discord",
        "Purple username",
        "Priority world review",
        "/sethome and /home commands",
        "Exclusive OBC skin each month",
      ],
    },
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 w-full">
      <div className="mb-6">
        <h1 className="text-[16px] font-medium text-[#e8e6f0] mb-1">
          Builders Club
        </h1>
        <p className="text-[11px] text-[#9490b0]">
          Support Plextoria and unlock exclusive perks. Cancel any time.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {tiers.map((tier) => (
          <div
            key={tier.name}
            className="rounded-xl p-4 bg-[#16151f]"
            style={{ border: `1px solid ${tier.border}` }}
          >
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className="text-[10px] font-medium px-2 py-0.5 rounded"
                    style={{
                      background: tier.bg,
                      color: tier.color,
                      border: `1px solid ${tier.border}`,
                    }}
                  >
                    {tier.name}
                  </span>
                  {tier.best && (
                    <span className="bg-[#f97316] text-white text-[8px] px-1.5 py-0.5 rounded">
                      BEST VALUE
                    </span>
                  )}
                </div>
                <div className="text-[16px] font-medium text-[#e8e6f0]">
                  {tier.price}{" "}
                  <span className="text-[11px] font-normal text-[#9490b0]">
                    / month
                  </span>
                </div>
                <div className="text-[11px] text-[#6a6780] mt-0.5">
                  or {tier.lifetime} one-time
                </div>
              </div>
              <div className="flex flex-col gap-1.5 items-end">
                <button
                  className="text-white text-[11px] font-medium px-4 py-1.5 rounded-lg"
                  style={{ background: tier.color }}
                >
                  Subscribe
                </button>
                <button
                  className="text-[11px] font-medium px-4 py-1.5 rounded-lg border"
                  style={{ color: tier.color, borderColor: tier.border }}
                >
                  Buy Lifetime
                </button>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              {tier.perks.map((perk) => (
                <div
                  key={perk}
                  className="text-[12px] text-[#b0adc8] flex items-center gap-2"
                >
                  <span style={{ color: tier.color }}>✓</span> {perk}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 bg-[#16151f] border border-[#2d2b3e] rounded-lg p-3 text-[11px] text-[#9490b0] text-center leading-relaxed">
        All memberships also receive a Plexstars signup bonus. Free gameplay
        rewards are available to everyone.
      </div>
    </div>
  );
}
