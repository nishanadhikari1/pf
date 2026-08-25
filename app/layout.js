import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { getProfile } from "@/lib/content";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono-jb",
  subsets: ["latin"],
  display: "swap",
});

export async function generateMetadata() {
  const profile = await getProfile();
  const title = `${profile.name} — ${profile.role}`;
  const keywords = [
    profile.name,
    profile.role,
    ...(profile.focus || []),
    ...(profile.stack || []),
    "React",
    "Next.js",
  ];

  return {
    metadataBase: new URL(
      process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
    ),
    title,
    description: profile.tagline,
    keywords,
    authors: [{ name: profile.name }],
    icons: {
      icon: "/me-round.svg",
      shortcut: "/me-round.svg",
      apple: "/me.jpeg",
    },
    openGraph: {
      title,
      description: profile.tagline,
      type: "website",
      images: [
        { url: "/me.jpeg", width: 400, height: 400, alt: profile.name },
      ],
    },
    twitter: {
      card: "summary",
      title,
      description: profile.tagline,
      images: ["/me.jpeg"],
    },
  };
}

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf8f3" },
    { media: "(prefers-color-scheme: dark)", color: "#0c0a08" },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="bg-bg text-text">
        <noscript>
          {/* Scroll reveals start hidden; without JS nothing would un-hide them. */}
          <style>{`.reveal,.line-in{opacity:1!important;transform:none!important;animation:none!important}`}</style>
        </noscript>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
