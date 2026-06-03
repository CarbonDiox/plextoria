import { getAllPosts, getPostBySlug } from "@/lib/blog";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { MDXRemote } from "next-mdx-remote/rsc";
import { useMDXComponents } from "@/mdx-components";

export async function generateStaticParams() {
  const posts = getAllPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return {};

  const url = `https://plextoria.com/blog/${slug}`;

  return {
    title: `${post.title} | Plextoria Blog`,
    description: post.description,
    authors: [{ name: post.author }],
    openGraph: {
      title: post.title,
      description: post.description,
      url,
      siteName: "Plextoria",
      type: "article",
      publishedTime: post.pubDate,
      authors: [post.author],
      tags: post.tags,
    },
    twitter: {
      card: "summary",
      title: post.title,
      description: post.description,
    },
    alternates: {
      canonical: url,
    },
  };
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    author: {
      "@type": "Person",
      name: post.author,
    },
    datePublished: post.pubDate,
    url: `https://plextoria.com/blog/${slug}`,
    publisher: {
      "@type": "Organization",
      name: "Plextoria",
      url: "https://plextoria.com",
    },
    keywords: post.tags.join(", "),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="max-w-3xl mx-auto px-4 py-12">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-xs font-medium text-[#f97316] uppercase tracking-wide">
              {post.category}
            </span>
            <time
              dateTime={post.pubDate}
              className="text-[#6a6780] text-xs"
            >
              {formatDate(post.pubDate)}
            </time>
            <span className="text-[#6a6780] text-xs">
              {post.readingTime} min read
            </span>
          </div>
          <h1 className="text-3xl font-bold text-[#e8e6f0] mb-3">
            {post.title}
          </h1>
          <p className="text-[#9490b0] text-lg leading-7">{post.description}</p>
          <div className="flex items-center gap-2 mt-4 pt-4 border-t border-[#2d2b3e]">
            <span className="text-sm text-[#6a6780]">By</span>
            <span className="text-sm text-[#9490b0] font-medium">
              {post.author}
            </span>
          </div>
        </div>

        <article className="prose-custom">
          <MDXRemote source={post.content} components={useMDXComponents({})} />
        </article>

        {post.tags.length > 0 && (
          <div className="mt-12 pt-6 border-t border-[#2d2b3e]">
            <span className="text-xs text-[#6a6780] uppercase tracking-wide mr-3">
              Tags
            </span>
            <div className="inline-flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs bg-[#1e1c2e] border border-[#2d2b3e] text-[#6a6780] px-2 py-0.5 rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}
      </main>
    </>
  );
}
