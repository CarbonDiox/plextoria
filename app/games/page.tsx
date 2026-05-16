export default function GamesPage() {
  const games = [
    { name: "Sky Battles", creator: "AceFlyer", tag: "Action", players: "1,240", bg: "#0e1d34", color: "#378add", emoji: "⚔️" },
    { name: "Zombie Siege", creator: "DarkCraft", tag: "Survival", players: "892", bg: "#200e0e", color: "#e24b4a", emoji: "💀" },
    { name: "Fantasy Realms", creator: "LoremDev", tag: "RPG", players: "640", bg: "#110e22", color: "#7f77dd", emoji: "🌙" },
    { name: "Forest Escape", creator: "TreeHugger", tag: "Adventure", players: "412", bg: "#0a1a0a", color: "#3b6d11", emoji: "🌲" },
    { name: "Pirate Cove", creator: "SeaDog", tag: "Roleplay", players: "201", bg: "#1c1200", color: "#ba7517", emoji: "⚓" },
    { name: "Night Terrors", creator: "Spooked", tag: "Horror", players: "178", bg: "#100e20", color: "#534ab7", emoji: "👁️" },
  ];

  const categories = ["All", "Action", "Adventure", "Roleplay", "Survival", "Racing", "Horror", "Tycoon"];

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 w-full">
      {/* Search */}
      <input
        type="text"
        placeholder="Search 847 games..."
        className="w-full bg-[#16151f] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[12px] text-[#e8e6f0] outline-none mb-3 focus:border-[#f9731688]"
      />

      {/* Category filters */}
      <div className="flex flex-wrap gap-2 mb-4">
        {categories.map((cat, i) => (
          <button
            key={cat}
            className={`text-[11px] px-3 py-1 rounded-full border cursor-pointer ${
              i === 0
                ? "bg-[#7c3f0f33] border-[#f9731655] text-[#f97316]"
                : "bg-[#16151f] border-[#2d2b3e] text-[#9490b0]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Header row */}
      <div className="flex items-center justify-between mb-3">
        <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest">
          847 games
        </div>
        <select className="bg-[#16151f] border border-[#2d2b3e] text-[#e8e6f0] text-[11px] px-2 py-1 rounded-md outline-none cursor-pointer">
          <option>Most popular</option>
          <option>Newest</option>
          <option>Top rated</option>
        </select>
      </div>

      {/* Game grid */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        {games.map((game) => (
          <div
            key={game.name}
            className="bg-[#16151f] border border-[#2d2b3e] rounded-xl overflow-hidden cursor-pointer hover:border-[#4a4860] transition-colors"
          >
            <div
              className="h-[76px] flex items-center justify-center text-3xl"
              style={{ background: game.bg, color: game.color }}
            >
              {game.emoji}
            </div>
            <div className="p-2">
              <div className="text-[12px] font-medium text-[#e8e6f0] mb-1">
                {game.name}
              </div>
              <div className="flex items-center gap-2 text-[11px] text-[#9490b0]">
                <span>by {game.creator}</span>
                <span className="bg-[#7c3f0f33] text-[#f97316] text-[10px] px-1.5 py-0.5 rounded">
                  {game.tag}
                </span>
              </div>
              <div className="text-[11px] text-[#9490b0] mt-1">
                🟢 {game.players} playing
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Load more */}
      <div className="text-center text-[11px] text-[#9490b0]">
        Showing 6 of 847 ·{" "}
        <span className="text-[#f97316] cursor-pointer">Load more</span>
      </div>
    </div>
  );
}
