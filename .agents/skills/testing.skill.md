# Skill: Testing (Unit & Integration)

## Purpose
Use this skill when writing tests. PromptWars scores test coverage as a signal — every feature should have at least a basic test alongside it.

---

## Stack
- Jest + React Testing Library (RTL) for component/unit tests
- `@testing-library/jest-dom` for DOM matchers
- `msw` (Mock Service Worker) for API mocking in integration tests
- Next.js built-in Jest config

---

## Setup

```bash
npm install -D jest jest-environment-jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

```js
// jest.config.js
const nextJest = require("next/jest");
const createJestConfig = nextJest({ dir: "./" });

module.exports = createJestConfig({
  setupFilesAfterFramework: ["<rootDir>/jest.setup.ts"],
  testEnvironment: "jest-environment-jsdom",
});
```

```ts
// jest.setup.ts
import "@testing-library/jest-dom";
```

---

## Rules

1. **Test behavior, not implementation.** Assert what the user sees or what the function returns — not internal state or method calls.
2. **One concept per test.** Each `it()` block should test exactly one thing.
3. **Use descriptive test names.** `it("shows an error when email is empty")` not `it("works")`.
4. **Mock external dependencies.** Never make real API or Gemini calls in tests — mock them.
5. **Colocate tests.** Put `component.test.tsx` next to `component.tsx`, or use a `__tests__` folder.
6. **Always test the unhappy path.** Error states, empty states, loading states matter as much as the happy path.

---

## Unit Test — Utility Function

```ts
// lib/validate.test.ts
import { validateString } from "./validate";

describe("validateString", () => {
  it("returns trimmed string for valid input", () => {
    expect(validateString("  hello  ")).toBe("hello");
  });

  it("throws for empty string", () => {
    expect(() => validateString("")).toThrow("Invalid input");
  });

  it("throws when input exceeds max length", () => {
    expect(() => validateString("a".repeat(1001), 1000)).toThrow("max length");
  });

  it("throws for non-string input", () => {
    expect(() => validateString(123 as unknown)).toThrow("Invalid input");
  });
});
```

---

## Component Test — React Testing Library

```tsx
// components/SubmitButton.test.tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SubmitButton from "./SubmitButton";

describe("SubmitButton", () => {
  it("renders with label text", () => {
    render(<SubmitButton label="Send" isLoading={false} onClick={() => {}} />);
    expect(screen.getByRole("button", { name: "Send" })).toBeInTheDocument();
  });

  it("shows loading state and disables button when isLoading is true", () => {
    render(<SubmitButton label="Send" isLoading={true} onClick={() => {}} />);
    const btn = screen.getByRole("button");
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute("aria-busy", "true");
  });

  it("calls onClick when clicked", async () => {
    const handleClick = jest.fn();
    render(<SubmitButton label="Send" isLoading={false} onClick={handleClick} />);
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
```

---

## API Route Test (Integration)

```ts
// app/api/generate/route.test.ts
import { POST } from "./route";
import { NextRequest } from "next/server";

// Mock the Gemini SDK
jest.mock("@google/generative-ai", () => ({
  GoogleGenerativeAI: jest.fn().mockImplementation(() => ({
    getGenerativeModel: () => ({
      generateContent: jest.fn().mockResolvedValue({
        response: { text: () => "mocked response" },
      }),
    }),
  })),
}));

describe("POST /api/generate", () => {
  it("returns generated text for valid prompt", async () => {
    const req = new NextRequest("http://localhost/api/generate", {
      method: "POST",
      body: JSON.stringify({ prompt: "Hello" }),
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.result).toBe("mocked response");
  });

  it("returns 400 for missing prompt", async () => {
    const req = new NextRequest("http://localhost/api/generate", {
      method: "POST",
      body: JSON.stringify({}),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
  });
});
```

---

## What to Test for Every Feature
| Layer | What to test |
|---|---|
| Utility/lib | All branches — valid input, invalid input, edge cases |
| Component | Renders correctly, user interactions, loading/error states |
| API Route | Happy path, missing/invalid input (400), error handling (500) |
| Integration | Full user flow from UI action to mocked API response |

---

## Common Mistakes That Hurt Scores
- Writing tests that only test the happy path — missing error coverage.
- Testing implementation details (checking state variables directly) instead of behavior.
- Not mocking external services — tests that make real API calls are flaky and slow.
- Test files not picked up by Jest — check naming: `.test.ts` or `.spec.ts`.
- Asserting on text content that's prone to change instead of roles/labels.
