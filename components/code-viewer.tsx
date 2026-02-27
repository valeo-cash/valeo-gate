"use client";

import { useState, useCallback } from "react";

interface CodeViewerProps {
  content: string;
  filename: string;
}

export function CodeViewer({ content, filename }: CodeViewerProps) {
  const [copied, setCopied] = useState(false);
  const lines = content.split("\n");

  const handleCopy = useCallback(async () => {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }, [content]);

  return (
    <div className="h-full flex flex-col bg-[#FAFAFA] rounded-lg overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-200 bg-white">
        <span className="text-xs font-mono text-gray-500">{filename}</span>
        <button
          onClick={handleCopy}
          className="text-xs text-gray-400 hover:text-gray-600 transition-colors px-2 py-1"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>

      <div className="flex-1 overflow-auto">
        <pre className="text-sm leading-relaxed p-4">
          <code className="font-mono text-[#1A1A1A]">
            {lines.map((line, i) => (
              <div key={i} className="flex">
                <span className="inline-block w-10 flex-shrink-0 text-right pr-4 text-gray-300 select-none">
                  {i + 1}
                </span>
                <span className="flex-1 whitespace-pre">{line}</span>
              </div>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
}
