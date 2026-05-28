import type { MDXComponents } from "mdx/types";
import React from "react";

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    h1: ({ children }) => (
      <h1 className="text-[22px] font-semibold text-[#e8e6f0] mb-4 mt-0">{children}</h1>
    ),
    h2: ({ children }) => (
      <h2 className="text-[16px] font-semibold text-[#e8e6f0] mb-3 mt-8 pb-2 border-b border-[#2d2b3e]">{children}</h2>
    ),
    h3: ({ children }) => (
      <h3 className="text-[13px] font-semibold text-[#e8e6f0] mb-2 mt-6">{children}</h3>
    ),
    p: ({ children }) => (
      <p className="text-[13px] text-[#b0adc8] leading-relaxed mb-4">{children}</p>
    ),
    a: ({ href, children }) => (
      <a href={href} className="text-[#f97316] hover:underline">
        {children}
      </a>
    ),
    ul: ({ children }) => (
      <ul className="list-disc list-outside ml-5 mb-4 flex flex-col gap-1">{children}</ul>
    ),
    ol: ({ children }) => (
      <ol className="list-decimal list-outside ml-5 mb-4 flex flex-col gap-1">{children}</ol>
    ),
    li: ({ children }) => (
      <li className="text-[13px] text-[#b0adc8] leading-relaxed">{children}</li>
    ),
    code: ({ children, className }) => {
      const isBlock = className !== undefined;
      if (isBlock) {
        return (
          <code className="text-[12px] text-[#e8e6f0] font-mono leading-relaxed">
            {children}
          </code>
        );
      }
      return (
        <code className="bg-[#0d0d12] border border-[#2d2b3e] text-[#f97316] text-[12px] px-1.5 py-0.5 rounded font-mono">
          {children}
        </code>
      );
    },
    pre: ({ children }) => {
      const patchedChildren = React.Children.map(children, (child) => {
        if (React.isValidElement(child) && (child as React.ReactElement<{ className?: string }>).type === "code") {
          const el = child as React.ReactElement<{ className?: string; children?: React.ReactNode }>;
          return React.cloneElement(el, {
            className: el.props.className ?? "__block__",
          });
        }
        return child;
      });
      return (
        <pre className="bg-[#0d0d12] border border-[#2d2b3e] rounded-xl p-4 mb-4 overflow-x-auto text-[12px] font-mono leading-relaxed">
          {patchedChildren}
        </pre>
      );
    },
    blockquote: ({ children }) => (
      <blockquote className="border-l-2 border-[#f97316] pl-4 mb-4 text-[#9490b0] italic">
        {children}
      </blockquote>
    ),
    table: ({ children }) => (
      <div className="overflow-x-auto mb-4">
        <table className="w-full text-[12px] border-collapse">{children}</table>
      </div>
    ),
    th: ({ children }) => (
      <th className="text-left text-[10px] font-medium text-[#6a6780] uppercase tracking-widest px-3 py-2 border-b border-[#2d2b3e]">
        {children}
      </th>
    ),
    td: ({ children }) => (
      <td className="text-[#b0adc8] px-3 py-2 border-b border-[#2d2b3e]">
        {children}
      </td>
    ),
    hr: () => <hr className="border-[#2d2b3e] my-6" />,
    strong: ({ children }) => (
      <strong className="text-[#e8e6f0] font-semibold">{children}</strong>
    ),
    ...components,
  };
}
