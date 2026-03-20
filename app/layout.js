import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata = {
  title: "KisanSetu | AI Agent for Farmers",
  description:
    "Multimodal AI agent powered by Gemini that translates messy farm inputs — voice, video, photos — into structured, life-saving actions for Indian farmers and livestock rearers.",
  keywords: "KisanSetu, farmer AI, agriculture, livestock, crop disease, insurance claim, PMFBY",
  openGraph: {
    title: "KisanSetu | AI Agent for Farmers",
    description: "From messy inputs to executable actions — in seconds.",
    type: "website",
  },
};

/**
 * Root layout for KisanSetu application.
 * @param {{ children: React.ReactNode }} props
 */
export default function RootLayout({ children }) {
  return (
    <html lang="hi" className={`${inter.variable} h-full`}>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        <meta name="theme-color" content="#0a1a0f" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-full flex flex-col bg-mesh antialiased">
        {children}
      </body>
    </html>
  );
}
