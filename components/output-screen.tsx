"use client";

import { useState, useMemo } from "react";
import { Logo } from "./logo";
import { FileTree } from "./file-tree";
import { CodeViewer } from "./code-viewer";
import { downloadProject } from "@/lib/download-zip";
import { slugify } from "@/lib/parse-files";
import type { ParsedFile } from "@/lib/parse-files";

interface OutputScreenProps {
  files: ParsedFile[];
  prompt: string;
  network: string;
  onNewApp: () => void;
}

export function OutputScreen({
  files,
  prompt,
  network,
  onNewApp,
}: OutputScreenProps) {
  const [selectedPath, setSelectedPath] = useState<string | null>(
    files[0]?.path ?? null
  );
  const [mobileFileOpen, setMobileFileOpen] = useState(false);

  const selectedFile = useMemo(
    () => files.find((f) => f.path === selectedPath) ?? null,
    [files, selectedPath]
  );

  const summary = useMemo(() => {
    const paidEndpoints = files.filter(
      (f) =>
        f.path.includes("/api/") &&
        !f.path.includes("health") &&
        f.path.endsWith("route.ts")
    ).length;
    const hasX402 = files.some((f) => f.content.includes("x402"));
    return {
      fileCount: files.length,
      paidEndpoints,
      package: hasX402 ? "x402-next" : "",
      network,
    };
  }, [files, network]);

  const handleDownload = async () => {
    const name = slugify(prompt) || "valeo-gate-app";
    await downloadProject(files, name);
  };

  return (
    <div className="h-screen flex flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 flex-shrink-0">
        <Logo />
        <div className="flex items-center gap-3">
          <button
            onClick={handleDownload}
            className="bg-black text-white px-4 py-2 text-sm font-medium rounded-lg hover:bg-gray-900 transition-colors"
          >
            Download ZIP
          </button>
          <button
            onClick={onNewApp}
            className="border border-gray-200 text-black px-4 py-2 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors"
          >
            New App
          </button>
        </div>
      </div>

      {/* Mobile file selector */}
      <div className="md:hidden px-4 py-2 border-b border-gray-200 flex-shrink-0">
        <button
          onClick={() => setMobileFileOpen(!mobileFileOpen)}
          className="w-full text-left text-sm font-mono text-gray-600 py-2 flex items-center justify-between"
        >
          <span>{selectedPath || "Select a file"}</span>
          <span className="text-gray-400 text-xs">
            {mobileFileOpen ? "▴" : "▾"}
          </span>
        </button>
        {mobileFileOpen && (
          <div className="border border-gray-200 rounded-lg mb-2 max-h-60 overflow-y-auto bg-white">
            {files.map((f) => (
              <button
                key={f.path}
                onClick={() => {
                  setSelectedPath(f.path);
                  setMobileFileOpen(false);
                }}
                className={`w-full text-left text-sm font-mono px-3 py-1.5 ${
                  f.path === selectedPath
                    ? "bg-gray-50 text-black"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                {f.path}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main content */}
      <div className="flex-1 flex min-h-0">
        {/* File tree — hidden on mobile */}
        <div className="hidden md:block w-60 border-r border-gray-200 overflow-y-auto flex-shrink-0">
          <FileTree
            files={files}
            selectedPath={selectedPath}
            onSelect={setSelectedPath}
          />
        </div>

        {/* Code viewer */}
        <div className="flex-1 min-w-0">
          {selectedFile ? (
            <CodeViewer
              content={selectedFile.content}
              filename={selectedFile.path}
            />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400 text-sm">
              Select a file to view
            </div>
          )}
        </div>
      </div>

      {/* Bottom summary */}
      <div className="px-4 py-2 border-t border-gray-200 text-xs text-gray-400 flex-shrink-0">
        {summary.fileCount} files
        {summary.package && <span> · {summary.package}</span>}
        <span> · {summary.network}</span>
        {summary.paidEndpoints > 0 && (
          <span>
            {" "}
            · {summary.paidEndpoints} paid endpoint
            {summary.paidEndpoints !== 1 && "s"}
          </span>
        )}
      </div>
    </div>
  );
}
