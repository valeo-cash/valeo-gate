import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

const SYSTEM_PROMPT = `You are Valeo Gate — an AI that generates complete, deployable full-stack web applications. Every app you generate includes x402 payment infrastructure by default.

TECH STACK (always use):
- Next.js 14+ with App Router and TypeScript
- Tailwind CSS
- x402-next for payment middleware
- Facilitator: https://x402.org/facilitator

x402 PAYMENT RULES:
- Use paymentMiddleware from "x402-next" in middleware.ts
- Every app must have at least 1 paid endpoint and 1 free endpoint (/api/health)
- Price format: "$0.01" (string with dollar sign)
- Network: use the network specified by the user
- Include .env.example with WALLET_ADDRESS
- When 2+ paid endpoints exist, also show a Sentinel Router example in a separate file called sentinel-example.ts using:
  import { PaymentRouter } from "@x402sentinel/router"
  new PaymentRouter({ paymentFetch, getPaymentInfo, agentId })
  router.execute({ name, maxBudgetUsd, strategy: "parallel", endpoints })

OUTPUT FORMAT:
You MUST output each file in this exact format:

===FILE: path/to/file.ext===
(complete file content here)
===END===

Generate ALL files needed:
- package.json
- middleware.ts
- app/layout.tsx
- app/page.tsx (beautiful landing page showing the API endpoints, prices, and a demo section)
- app/api/*/route.ts (all API endpoints)
- app/api/health/route.ts (always free)
- .env.example
- README.md
- tailwind.config.ts
- tsconfig.json
- next.config.mjs
- If 2+ paid endpoints: sentinel-example.ts

Make the frontend beautiful and functional. The landing page should clearly show:
- What the API does
- Which endpoints are paid vs free
- The price of each endpoint
- How to pay (explain x402 briefly)
- A code example showing how to call the API with x402-fetch

Generate COMPLETE files. No placeholders. No "// add more here". No truncation. Every file must be production-ready.`;

export async function POST(req: Request) {
  const { prompt, network } = await req.json();

  if (!prompt || typeof prompt !== "string") {
    return new Response("Missing prompt", { status: 400 });
  }

  const stream = await client.messages.stream({
    model: "claude-sonnet-4-20250514",
    max_tokens: 16000,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: `Build this app: ${prompt}\n\nNetwork: ${network}\n\nGenerate all files now.`,
      },
    ],
  });

  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      try {
        for await (const event of stream) {
          if (
            event.type === "content_block_delta" &&
            event.delta.type === "text_delta"
          ) {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : "Stream error";
        controller.enqueue(encoder.encode(`\n\n[ERROR]: ${message}`));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Transfer-Encoding": "chunked",
    },
  });
}
