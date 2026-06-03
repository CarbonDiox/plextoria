import { getAllPosts } from "@/lib/blog";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Blog | Plextoria",
  description:
    "News, updates, and guides from the Plextoria team. Stay up to date on new worlds, platform features, and creator tips.",
  openGraph: {
    title: "Blog | Plextoria",
    description:
      "News, updates, and guides from the Plextoria team.",
    url: "https://plextoria.com/blog",
    siteName: "Plextoria",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Blog | Plextoria",
    description:
      "News, updates, and guides from the Plextoria team.",
  },
  alternates: {
    canonical: "https://plextoria.com/blog",
  },
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function BlogIndexPage() {
  const posts = getAllPosts();

  return (
    <main className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-[#e8e6f0] mb-2">Blog</h1>
      <p className="text-[#9490b0] mb-10">
        News, updates, and guides from the Plextoria team.
      </p>

      {posts.length === 0 ? (
        <p className="text-[#6a6780]">No posts yet. Check back soon.</p>
      ) : (
        <ul className="space-y-8">
          {posts.map((post) => (
            <li key={post.slug}>
              <article>
                <div className="flex items-center gap-3 mb-1">
                  <span className="text-xs font-medium text-[#f97316] uppercase tracking-wide">
                    {post.category}
                  </span>
                  <span className="text-[#6a6780] text-xs">
                    {formatDate(post.pubDate)}
                  </span>
                  <span className="text-[#6a6780] text-xs">
                    {post.readingTime} min read
                  </span>
                </div>
                <Link href={`/blog/${post.slug}`}>
                  <h2 className="text-xl font-semibold text-[#e8e6f0] hover:text-[#f97316] transition-colors mb-1">
                    {post.title}
                  </h2>
                </Link>
                <p className="text-[#9490b0] text-sm leading-6">
                  {post.description}
                </p>
                {post.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {post.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-xs bg-[#1e1c2e] border border-[#2d2b3e] text-[#6a6780] px-2 py-0.5 rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
