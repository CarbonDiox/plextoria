import Link from "next/link";

const NAV = [
  {
    section: "Getting Started",
    pages: [
      { label: "Introduction", href: "/docs" },
      { label: "Your first mod", href: "/docs/first-mod" },
    ],
  },
  {
    section: "Mod Reference",
    pages: [
      { label: "File structure", href: "/docs/file-structure" },
      { label: "mod.conf format", href: "/docs/mod-conf" },
      { label: "Lua API overview", href: "/docs/lua-api" },
    ],
  },
  {
    section: "Guidelines",
    pages: [
      { label: "Restrictions", href: "/docs/restrictions" },
    ],
  },
];

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="max-w-5xl mx-auto px-4 py-6 w-full">
      <div className="flex gap-6">
        <aside className="w-48 flex-shrink-0">
          <div className="sticky top-6">
            <div className="text-[10px] font-medium text-[#f97316] uppercase tracking-widest mb-4">
              Documentation
            </div>
            <nav className="flex flex-col gap-4">
              {NAV.map((group) => (
                <div key={group.section}>
                  <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-2">
                    {group.section}
                  </div>
                  <div className="flex flex-col gap-0.5">
                    {group.pages.map((page) => (
                      <Link
                        key={page.href}
                        href={page.href}
                        className="text-[12px] text-[#9490b0] hover:text-[#e8e6f0] py-1 transition-colors"
                      >
                        {page.label}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </nav>
          </div>
        </aside>

        <main className="flex-1 min-w-0 bg-[#16151f] border border-[#2d2b3e] rounded-xl p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
