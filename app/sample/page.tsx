'use client';

/**
 * Sample page for the PromptWars Challenge application.
 * Demonstrates a simple, mobile‑first Tailwind UI using the Next.js App Router.
 *
 * @returns {JSX.Element} The rendered page component.
 */
export default function SamplePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-green-50 to-green-100 p-4">
      <h1 className="text-3xl font-bold text-green-800 md:text-5xl">
        PromptWars Sample Page
      </h1>
      <p className="mt-4 max-w-prose text-center text-gray-700 md:text-lg">
        This is a placeholder page that you can extend with your own features.
        It uses Tailwind CSS utilities for a clean, responsive layout.
      </p>
      <button
        className="mt-6 rounded-full bg-green-600 px-6 py-3 text-white transition-colors hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-400"
        onClick={() => alert('Hello from PromptWars!')}
      >
        Click Me
      </button>
    </main>
  );
}
