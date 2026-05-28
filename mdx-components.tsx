import type { MDXComponents } from "mdx/types";
import React from "react";
import hljs from "highlight.js/lib/core";
import lua from "highlight.js/lib/languages/lua";
import bash from "highlight.js/lib/languages/bash";
import ini from "highlight.js/lib/languages/ini";
import plaintext from "highlight.js/lib/languages/plaintext";

hljs.registerLanguage("lua", lua);
hljs.registerLanguage("bash", bash);
hljs.registerLanguage("ini", ini);
hljs.registerLanguage("plaintext", plaintext);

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
    code: ({ children }) => (
      <code className="bg-[#0d0d12] border border-[#2d2b3e] text-[#f97316] text-[12px] px-1.5 py-0.5 rounded font-mono">
        {children}
      </code>
    ),
    pre: ({ children }) => {
      const codeChild = React.Children.toArray(children).find(
        (child): child is React.ReactElement<{ className?: string; children?: React.ReactNode }> =>
          React.isValidElement(child)
      );
      const className = codeChild?.props?.className ?? "";
      const lang = className.replace("language-", "") || "plaintext";
      const codeContent = codeChild?.props?.children ?? children;
      const codeString = typeof codeContent === "string" ? codeContent.trimEnd() : "";

      let highlightedHtml = codeString;
      if (codeString) {
        try {
          const result = hljs.getLanguage(lang)
            ? hljs.highlight(codeString, { language: lang })
            : hljs.highlightAuto(codeString);
          highlightedHtml = result.value;
        } catch {
          highlightedHtml = codeString;
        }
      }

      return (
        <pre className="hljs bg-[#0d0d12] border border-[#2d2b3e] rounded-xl p-4 mb-4 overflow-x-auto leading-relaxed">
          <code
            className="text-[12px] font-mono leading-relaxed"
            dangerouslySetInnerHTML={{ __html: highlightedHtml }}
          />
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
