"use client";

import { Logo } from "./logo";
import type { ParsedFile } from "@/lib/parse-files";

interface GeneratingScreenProps {
  prompt: string;
  completedFiles: ParsedFile[];
  currentFile: string | null;
  onStop: () => void;
}

export function GeneratingScreen({
  prompt,
  completedFiles,
  currentFile,
  onStop,
}: GeneratingScreenProps) {
  return (
    <div className="min-h-screen flex items-start justify-center px-4 pt-24">
      <div className="w-full max-w-xl flex flex-col items-center gap-8">
        <Logo />

        <div className="w-full border border-gray-200 rounded-lg p-4 text-sm text-gray-600 bg-gray-50/50">
          {prompt}
        </div>

        <div className="w-full">
          <p className="text-lg font-medium text-black mb-6">
            Generating your app...
          </p>

          <div className="space-y-2">
            {completedFiles.map((file, i) => (
              <div
                key={file.path}
                className="flex items-center gap-3 text-sm animate-in fade-in"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <span className="text-black">✓</span>
                <span className="font-mono text-black">{file.path}</span>
              </div>
            ))}

            {currentFile && (
              <div className="flex items-center gap-3 text-sm animate-in fade-in">
                <span className="text-gray-400">◌</span>
                <span className="font-mono text-gray-400">{currentFile}</span>
              </div>
            )}
          </div>
        </div>

        <button
          onClick={onStop}
          className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
        >
          Stop
        </button>
      </div>
    </div>
  );
}
