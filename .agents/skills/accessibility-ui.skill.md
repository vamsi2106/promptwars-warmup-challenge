# Skill: Accessibility & UI Standards

## Purpose
Use this skill when building any UI component or page. Accessibility is a scored signal in PromptWars — don't skip it.

---

## Stack
- Next.js (App Router)
- Tailwind CSS
- Radix UI or native HTML semantics (preferred over custom ARIA hacks)

---

## Rules — Always Apply

### Semantic HTML
- Use the right element for the job: `<button>` for actions, `<a>` for navigation, `<nav>`, `<main>`, `<header>`, `<footer>`, `<section>` for structure.
- Never use `<div>` or `<span>` for interactive elements.
- One `<h1>` per page. Heading hierarchy must be logical (h1 → h2 → h3, no skipping).

### Images
- Every `<img>` and Next.js `<Image>` must have a descriptive `alt` attribute.
- Decorative images get `alt=""` and `aria-hidden="true"`.

### Forms
- Every input must have an associated `<label>` (use `htmlFor` + `id`, or wrap in `<label>`).
- Show clear error messages linked to the input via `aria-describedby`.
- Required fields must have `required` attribute and visual indicator.

### Keyboard & Focus
- All interactive elements must be reachable and usable via keyboard alone.
- Don't remove `outline` on focus without replacing it with a visible custom style.
- Use `tabIndex={0}` only when needed — prefer native focusable elements.

### Color & Contrast
- Text must meet WCAG AA contrast: 4.5:1 for normal text, 3:1 for large text.
- Never convey information by color alone — pair with icons, text, or patterns.

### ARIA — Use Sparingly
- Prefer native HTML semantics over ARIA attributes.
- When ARIA is needed: `aria-label` for icon-only buttons, `aria-live="polite"` for dynamic content updates, `role="alert"` for error messages.

---

## Accessible Button Pattern

```tsx
// Good — icon-only button
<button
  type="button"
  aria-label="Close dialog"
  className="p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
>
  <XIcon aria-hidden="true" />
</button>
```

---

## Accessible Form Pattern

```tsx
<div>
  <label htmlFor="email" className="block text-sm font-medium text-gray-700">
    Email <span aria-hidden="true">*</span>
  </label>
  <input
    id="email"
    type="email"
    name="email"
    required
    aria-describedby={error ? "email-error" : undefined}
    className="mt-1 block w-full rounded border-gray-300 focus:ring-2 focus:ring-blue-500"
  />
  {error && (
    <p id="email-error" role="alert" className="mt-1 text-sm text-red-600">
      {error}
    </p>
  )}
</div>
```

---

## Loading State Pattern (Screen Reader Friendly)

```tsx
<button disabled={isLoading} aria-busy={isLoading} type="submit">
  {isLoading ? (
    <>
      <span aria-hidden="true">Loading...</span>
      <span className="sr-only">Processing, please wait</span>
    </>
  ) : (
    "Submit"
  )}
</button>
```

---

## Page Structure Pattern

```tsx
// app/page.tsx
export default function Page() {
  return (
    <>
      <header>
        <nav aria-label="Main navigation">...</nav>
      </header>
      <main id="main-content" tabIndex={-1}>
        <h1>Page Title</h1>
        {/* content */}
      </main>
      <footer>...</footer>
    </>
  );
}
```

---

## Skip Link (Add to Root Layout)

```tsx
// app/layout.tsx
<a
  href="#main-content"
  className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-white focus:text-black focus:rounded"
>
  Skip to main content
</a>
```

---

## Common Mistakes That Hurt Scores
- Missing `alt` on images — caught by every accessibility scanner.
- `<div onClick={...}>` instead of `<button>` — not keyboard accessible.
- Inputs without labels — major a11y violation.
- Removing focus outline with just `outline: none` and no replacement.
- `aria-label` on elements that already have visible text — redundant and confusing.
