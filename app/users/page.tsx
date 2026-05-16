const users = [
  {
    initials: "DW",
    name: "dariuswing",
    color: "#f97316",
    online: true,
    badge: "Staff",
    badgeBg: "#2d0a0a",
    badgeColor: "#e24b4a",
    badgeBorder: "#e24b4a33",
    status: "Platform admin · Available for reports & appeals",
    staff: true,
  },
  {
    initials: "SP",
    name: "Spooked",
    color: "#534ab7",
    online: true,
    badge: "OBC",
    badgeBg: "#0e0c20",
    badgeColor: "#7f77dd",
    badgeBorder: "#534ab733",
    status: "In Night Terrors · 2,104 followers",
  },
  {
    initials: "AF",
    name: "AceFlyer",
    color: "#378add",
    online: true,
    badge: "BC",
    badgeBg: "#0c1c34",
    badgeColor: "#378add",
    badgeBorder: "#378add33",
    status: "Playing Sky Battles · 1,240 followers",
  },
  {
    initials: "WR",
    name: "WaveRunner",
    color: "#1d9e75",
    online: true,
    badge: "TBC",
    badgeBg: "#2a1a00",
    badgeColor: "#ba7517",
    badgeBorder: "#ba751733",
    status: "Editing Ocean Depths · 842 followers",
  },
  {
    initials: "TH",
    name: "TreeHugger",
    color: "#3b6d11",
    online: false,
    badge: null,
    status: "Last seen 2h ago · 318 followers",
  },
];

export default function UsersPage() {
  const staff = users.filter((u) => u.staff);
  const community = users.filter((u) => !u.staff);

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 w-full">
      <input
        type="text"
        placeholder="Search 12,480 users..."
        className="w-full bg-[#16151f] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[12px] text-[#e8e6f0] outline-none mb-3 focus:border-[#f9731688]"
      />

      <div className="flex flex-wrap gap-2 mb-4">
        {["All users", "Online", "Friends", "Staff"].map((f, i) => (
          <button
            key={f}
            className={`text-[11px] px-3 py-1 rounded-full border cursor-pointer ${
              i === 0
                ? "bg-[#7c3f0f33] border-[#f9731655] text-[#f97316]"
                : "bg-[#16151f] border-[#2d2b3e] text-[#9490b0]"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Staff section */}
      <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-2">
        Plextoria Staff
      </div>
      {staff.map((u) => (
        <UserCard key={u.name} user={u} />
      ))}

      {/* Community section */}
      <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-2 mt-4">
        Community
      </div>
      {community.map((u) => (
        <UserCard key={u.name} user={u} />
      ))}

      <div className="text-center text-[11px] text-[#9490b0] mt-4">
        Showing 5 of 12,480 ·{" "}
        <span className="text-[#f97316] cursor-pointer">Load more</span>
      </div>
    </div>
  );
}

function UserCard({ user }: { user: (typeof users)[0] }) {
  return (
    <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-3 flex items-center gap-3 mb-2 cursor-pointer hover:border-[#4a4860] transition-colors"
      style={user.staff ? { borderColor: "#e24b4a33" } : {}}
    >
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center text-[14px] font-medium text-white flex-shrink-0"
        style={{ background: user.color }}
      >
        {user.initials}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5 flex-wrap">
          <span className="text-[13px] font-medium text-[#e8e6f0]">
            {user.name}
          </span>
          {user.online ? (
            <>
              <span className="w-2 h-2 rounded-full bg-[#22c55e] inline-block" />
              <span className="text-[10px] text-[#22c55e]">Online</span>
            </>
          ) : (
            <>
              <span className="w-2 h-2 rounded-full bg-[#5f5e5a] inline-block" />
              <span className="text-[10px] text-[#9490b0]">Offline</span>
            </>
          )}
          {user.badge && (
            <span
              className="text-[9px] px-1.5 py-0.5 rounded border"
              style={{
                background: user.badgeBg,
                color: user.badgeColor,
                borderColor: user.badgeBorder,
              }}
            >
              {user.badge}
            </span>
          )}
        </div>
        <div className="text-[10px] text-[#9490b0] truncate">{user.status}</div>
      </div>
      <button className="bg-[#1e1c2a] border border-[#2d2b3e] text-[#e8e6f0] text-[10px] px-3 py-1 rounded-md flex-shrink-0">
        {user.staff ? "Message" : "Add friend"}
      </button>
    </div>
  );
}
