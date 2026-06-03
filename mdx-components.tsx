import type { MDXComponents } from "mdx/types";
import type { AnchorHTMLAttributes } from "react";
import Callout from "@/components/blog/Callout";

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    h1: ({ children }) => (
      <h1 className="text-3xl font-bold text-[#e8e6f0] mt-8 mb-4">{children}</h1>
    ),
    h2: ({ children }) => (
      <h2 className="text-2xl font-bold text-[#e8e6f0] mt-8 mb-3 border-b border-[#2d2b3e] pb-2">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="text-xl font-semibold text-[#e8e6f0] mt-6 mb-2">{children}</h3>
    ),
    p: ({ children }) => (
      <p className="text-[#9490b0] leading-7 mb-4">{children}</p>
    ),
    a: (props: AnchorHTMLAttributes<HTMLAnchorElement>) => {
      const { href, children, ...rest } = props;
      const isExternal = typeof href === "string" && href.startsWith("http");
      const extraProps = isExternal
        ? { target: "_blank", rel: "noopener noreferrer" }
        : {};
      return (
        <a href={href} {...extraProps} {...rest} className="text-[#f97316] hover:underline">
          {children}
        </a>
      );
    },
    ul: ({ children }) => (
      <ul className="list-disc list-inside text-[#9490b0] mb-4 space-y-1 ml-4">
        {children}
      </ul>
    ),
    ol: ({ children }) => (
      <ol className="list-decimal list-inside text-[#9490b0] mb-4 space-y-1 ml-4">
        {children}
      </ol>
    ),
    li: ({ children }) => <li className="leading-7">{children}</li>,
    blockquote: ({ children }) => (
      <blockquote className="border-l-4 border-[#f97316] pl-4 my-4 text-[#9490b0] italic">
        {children}
      </blockquote>
    ),
    code: ({ children }) => (
      <code className="bg-[#1e1c2e] text-[#f97316] px-1.5 py-0.5 rounded text-sm font-mono">
        {children}
      </code>
    ),
    pre: ({ children }) => (
      <pre className="bg-[#1e1c2e] border border-[#2d2b3e] rounded-lg p-4 overflow-x-auto mb-4 text-sm font-mono text-[#e8e6f0]">
        {children}
      </pre>
    ),
    table: ({ children }) => (
      <div className="overflow-x-auto mb-4">
        <table className="w-full border-collapse text-sm">{children}</table>
      </div>
    ),
    th: ({ children }) => (
      <th className="border border-[#2d2b3e] bg-[#1e1c2e] text-[#e8e6f0] font-semibold px-3 py-2 text-left">
        {children}
      </th>
    ),
    td: ({ children }) => (
      <td className="border border-[#2d2b3e] text-[#9490b0] px-3 py-2">
        {children}
      </td>
    ),
    hr: () => <hr className="border-[#2d2b3e] my-8" />,
    strong: ({ children }) => (
      <strong className="text-[#e8e6f0] font-semibold">{children}</strong>
    ),
    Callout,
    ...components,
  };
}
