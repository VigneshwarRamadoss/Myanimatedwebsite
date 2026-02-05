import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import CustomCursor from "@/components/ui/CustomCursor";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Vigneshwar Ramadoss | Creative Developer",
  description: "Senior Creative Developer specialized in high-end scrollytelling experiences and high-performance web applications.",
  keywords: ["Creative Developer", "Frontend Engineer", "Next.js", "Framer Motion", "UI/UX Design", "Vigneshwar Ramadoss"],
  authors: [{ name: "Vigneshwar Ramadoss" }],
  openGraph: {
    title: "Vigneshwar Ramadoss | Creative Developer",
    description: "Senior Creative Developer specialized in high-end scrollytelling experiences.",
    type: "website",
    locale: "en_US",
    url: "https://vicky.dev", // Current site URL
    siteName: "Vigneshwar Portfolio",
  },
  twitter: {
    card: "summary_large_image",
    title: "Vigneshwar Ramadoss | Creative Developer",
    description: "Senior Creative Developer specialized in high-end scrollytelling experiences.",
    creator: "@vcky",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#0B0B10",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth bg-[color:var(--bg0)]">
      <body className={`${inter.variable} antialiased selection:bg-[color:var(--accent)] selection:text-white bg-[color:var(--bg0)] min-h-screen`} suppressHydrationWarning>
        <CustomCursor />
        <Nav />
        {children}
      </body>
    </html>
  );
}
