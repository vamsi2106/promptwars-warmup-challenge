# Skill: Gemini API Integration

## Purpose
Use this skill whenever integrating Google Gemini API into the app — for text generation, multimodal input, chat, or structured output.

---

## Stack
- Next.js (App Router)
- `@google/generative-ai` SDK
- Server-side only (never expose API key to client)

---

## Setup

```bash
npm install @google/generative-ai
```

```env
# .env.local
GEMINI_API_KEY=your_key_here
```

---

## Rules

1. **Always call Gemini from a Next.js Route Handler** (`app/api/.../route.ts`), never from client components.
2. **Use `gemini-1.5-flash`** for speed-sensitive tasks; `gemini-1.5-pro` for complex reasoning.
3. **Always set a system instruction** — never send a bare user prompt.
4. **Validate and sanitize** all user input before passing to Gemini.
5. **Handle errors explicitly** — catch and return structured error responses, never leak raw SDK errors to the client.
6. **Stream responses** when output is long — use `generateContentStream`.

---

## Standard Route Handler Pattern

```ts
// app/api/generate/route.ts
import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      systemInstruction: "You are a helpful assistant. Be concise and accurate.",
    });

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    return NextResponse.json({ result: text });
  } catch (err) {
    console.error("Gemini error:", err);
    return NextResponse.json({ error: "Generation failed" }, { status: 500 });
  }
}
```

---

## Structured JSON Output Pattern

When you need Gemini to return structured data:

```ts
const result = await model.generateContent(
  `${prompt}\n\nRespond ONLY with a valid JSON object. No markdown, no explanation.`
);

const raw = result.response.text().replace(/```json|```/g, "").trim();
const parsed = JSON.parse(raw);
```

---

## Streaming Pattern

```ts
// app/api/stream/route.ts
export async function POST(req: NextRequest) {
  const { prompt } = await req.json();
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const streamResult = await model.generateContentStream(prompt);

  const stream = new ReadableStream({
    async start(controller) {
      for await (const chunk of streamResult.stream) {
        controller.enqueue(new TextEncoder().encode(chunk.text()));
      }
      controller.close();
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
```

---

## Common Mistakes to Avoid
- Never use `process.env.GEMINI_API_KEY` in a client component — it will be undefined and leak intent.
- Don't retry on every error — only retry on 429 (rate limit), not on 400/500.
- Don't assume Gemini always returns valid JSON — always wrap `JSON.parse` in try/catch.
