# Skill: Code Quality & Security

## Purpose
Use this skill as a baseline for every file generated in this project. These are non-negotiable standards that directly affect the PromptWars automated code assessment score.

---

## Stack
- Next.js 14+ (App Router)
- TypeScript (strict mode)
- ESLint + Prettier

---

## Rules — Always Apply

### TypeScript
- No `any` types. Use `unknown` and narrow it, or define a proper interface.
- Enable strict mode in `tsconfig.json`: `"strict": true`.
- Type all function parameters and return values explicitly.
- Use `zod` or manual validation for any external input (API body, form data, query params).

### Security
- **Never** expose secrets in client components or `next.config.js` `env` (use `NEXT_PUBLIC_` only for truly public values).
- Sanitize all user input before using in queries, prompts, or file paths.
- Use `Content-Security-Policy` headers — add via `next.config.js` headers.
- Rate-limit sensitive API routes — add a simple in-memory or Redis-based check.
- Always validate HTTP method in Route Handlers (`if (req.method !== 'POST') return 405`).

### Code Structure
- One responsibility per file. Route handlers only handle HTTP — delegate logic to service files.
- Keep components small. If a component exceeds ~100 lines, split it.
- No unused imports, variables, or dead code.
- Use named exports for utilities; default exports only for page/layout components.

### Error Handling
- All async functions must have try/catch.
- Return structured error responses: `{ error: string, code?: string }`.
- Never return raw error objects or stack traces to the client.
- Log errors server-side with enough context to debug.

---

## tsconfig.json (required settings)

```json
{
  "compilerOptions": {
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "forceConsistentCasingInFileNames": true
  }
}
```

---

## next.config.js Security Headers

```js
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-XSS-Protection", value: "1; mode=block" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Content-Security-Policy",
    value: "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';",
  },
];

module.exports = {
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};
```

---

## Input Validation Pattern

```ts
// lib/validate.ts
export function validateString(val: unknown, maxLen = 1000): string {
  if (typeof val !== "string" || val.trim().length === 0) {
    throw new Error("Invalid input: must be a non-empty string");
  }
  if (val.length > maxLen) {
    throw new Error(`Input exceeds max length of ${maxLen}`);
  }
  return val.trim();
}
```

---

## Route Handler Method Guard

```ts
if (req.method !== "POST") {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
}
```

---

## Common Mistakes That Hurt Scores
- Using `any` type anywhere — automated tools flag this immediately.
- Returning `500` with the raw `err.message` — leaks internals, flagged as a security issue.
- Skipping input validation — automated scanners catch missing checks.
- Unused variables — TypeScript strict mode + ESLint will flag these.
- Hardcoded secrets anywhere in the codebase — instant security fail.
