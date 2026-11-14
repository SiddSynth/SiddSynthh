import type { Metadata } from "next";
import { Cormorant_Garamond, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://siddharthsharma.dev"),
  title: "Siddharth Sharma — AI, Data & Software",
  description:
    "Portfolio of Siddharth Sharma. B.Tech Computer Science (AI) graduate building intelligent data, AI, and software systems.",
  keywords: [
    "Siddharth Sharma",
    "Software Engineer",
    "AI Engineer",
    "Data Analyst",
    "Agentic RAG",
    "Machine Learning",
    "Next.js",
    "NestJS",
    "Portfolio",
  ],
  authors: [{ name: "Siddharth Sharma" }],
  creator: "Siddharth Sharma",
  openGraph: {
    title: "Siddharth Sharma — AI, Data & Software",
    description:
      "B.Tech Computer Science (AI) graduate building intelligent data, AI, and software systems.",
    url: "https://siddharthsharma.dev",
    siteName: "Siddharth Sharma Portfolio",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/images/hero-poster.webp",
        width: 1920,
        height: 1080,
        alt: "Siddharth Sharma — The Infinite Horizon",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Siddharth Sharma — AI, Data & Software",
    description:
      "B.Tech Computer Science (AI) graduate building intelligent data, AI, and software systems.",
    images: ["/images/hero-poster.webp"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${cormorant.variable} h-full antialiased dark`}
    >
      <head>
        <link
          rel="preload"
          as="image"
          href="/images/hero-poster.webp"
          type="image/webp"
          fetchPriority="high"
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#09090b] text-[#f4f4f6] selection:bg-violet-600/30 selection:text-violet-200">
        {children}
      </body>
    </html>
  );
}
