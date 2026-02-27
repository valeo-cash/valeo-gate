"use client";

import { useEffect, useState, useRef } from "react";
import { Logo } from "./logo";

const PLACEHOLDERS = [
  "A SaaS API that charges $0.05 per AI-generated image",
  "A DeFi data marketplace with whale alerts and token prices",
  "A paid weather API with free health check endpoint",
  "An NFT metadata service charging per lookup on Solana",
  "A research agent that calls 5 paid APIs with budget caps",
];

interface InputScreenProps {
  onGenerate: (prompt: string, network: string) => void;
}

export function InputScreen({ onGenerate }: InputScreenProps) {
  const [prompt, setPrompt] = useState("");
  const [network, setNetwork] = useState("base-sepolia");
  const [placeholder] = useState(
    () => PLACEHOLDERS[Math.floor(Math.random() * PLACEHOLDERS.length)]
  );
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  const handleSubmit = () => {
    if (!prompt.trim()) return;
    onGenerate(prompt.trim(), network);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-xl flex flex-col items-center gap-8">
        <Logo />

        <div className="text-center space-y-2">
          <h1 className="text-2xl font-medium text-black">
            Describe your app. We&apos;ll build it
            <br />
            with payments included.
          </h1>
        </div>

        <textarea
          ref={textareaRef}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={placeholder}
          rows={4}
          className="w-full border border-gray-200 rounded-lg p-4 text-base text-black placeholder:text-gray-400 resize-none focus:outline-none focus:border-gray-300 transition-colors min-h-[120px]"
          onKeyDown={(e) => {
            if (e.key === "Enter" && e.metaKey) handleSubmit();
          }}
        />

        <div className="flex items-center gap-6 text-sm">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="network"
              value="base-sepolia"
              checked={network === "base-sepolia"}
              onChange={(e) => setNetwork(e.target.value)}
              className="accent-black"
            />
            <span className="text-gray-600">Base Sepolia (testnet)</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="network"
              value="base"
              checked={network === "base"}
              onChange={(e) => setNetwork(e.target.value)}
              className="accent-black"
            />
            <span className="text-gray-600">Base (mainnet)</span>
          </label>
        </div>

        <button
          onClick={handleSubmit}
          disabled={!prompt.trim()}
          className="bg-black text-white px-8 py-3 text-sm font-medium rounded-lg disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-900 transition-colors"
        >
          Generate
        </button>

        <p className="text-xs text-gray-400 text-center">
          Every app includes x402 USDC payments · Base · Solana · Sentinel
          Router
        </p>
      </div>
    </div>
  );
}
