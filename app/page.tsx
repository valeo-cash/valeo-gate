"use client";

import { useState, useRef, useCallback } from "react";
import { InputScreen } from "@/components/input-screen";
import { GeneratingScreen } from "@/components/generating-screen";
import { OutputScreen } from "@/components/output-screen";
import {
  parseFilesFromStream,
  getCurrentFile,
  type ParsedFile,
} from "@/lib/parse-files";

type AppState = "input" | "generating" | "output";

export default function Home() {
  const [appState, setAppState] = useState<AppState>("input");
  const [prompt, setPrompt] = useState("");
  const [network, setNetwork] = useState("base-sepolia");
  const [streamText, setStreamText] = useState("");
  const [completedFiles, setCompletedFiles] = useState<ParsedFile[]>([]);
  const [currentFile, setCurrentFile] = useState<string | null>(null);
  const [files, setFiles] = useState<ParsedFile[]>([]);
  const abortRef = useRef<AbortController | null>(null);

  const handleGenerate = useCallback(
    async (userPrompt: string, userNetwork: string) => {
      setPrompt(userPrompt);
      setNetwork(userNetwork);
      setAppState("generating");
      setStreamText("");
      setCompletedFiles([]);
      setCurrentFile(null);
      setFiles([]);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: userPrompt, network: userNetwork }),
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          throw new Error("Failed to start generation");
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let accumulated = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          accumulated += decoder.decode(value, { stream: true });
          setStreamText(accumulated);

          const parsed = parseFilesFromStream(accumulated);
          setCompletedFiles(parsed);

          const inProgress = getCurrentFile(accumulated);
          setCurrentFile(inProgress);
        }

        const finalFiles = parseFilesFromStream(accumulated);
        setFiles(finalFiles);
        setCompletedFiles(finalFiles);
        setCurrentFile(null);

        if (finalFiles.length > 0) {
          setAppState("output");
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          setAppState("input");
          return;
        }
        console.error("Generation error:", err);
      }
    },
    []
  );

  const handleStop = useCallback(() => {
    abortRef.current?.abort();
    const parsed = parseFilesFromStream(streamText);
    if (parsed.length > 0) {
      setFiles(parsed);
      setAppState("output");
    } else {
      setAppState("input");
    }
  }, [streamText]);

  const handleNewApp = useCallback(() => {
    setAppState("input");
    setPrompt("");
    setNetwork("base-sepolia");
    setStreamText("");
    setCompletedFiles([]);
    setCurrentFile(null);
    setFiles([]);
  }, []);

  if (appState === "generating") {
    return (
      <GeneratingScreen
        prompt={prompt}
        completedFiles={completedFiles}
        currentFile={currentFile}
        onStop={handleStop}
      />
    );
  }

  if (appState === "output") {
    return (
      <OutputScreen
        files={files}
        prompt={prompt}
        network={network}
        onNewApp={handleNewApp}
      />
    );
  }

  return <InputScreen onGenerate={handleGenerate} />;
}
