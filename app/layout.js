import "@fontsource-variable/geist";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "./globals.css";
import { Providers } from "./providers";
import { getProfile } from "@/lib/content";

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
      process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    ),
    title,
    description: profile.tagline,
    keywords,
    authors: [{ name: profile.name }],
    icons: {
      icon: "/mark.svg",
      shortcut: "/mark.svg",
      apple: "/me.jpeg",
    },
    openGraph: {
      title,
      description: profile.tagline,
      type: "website",
      images: [{ url: "/me.jpeg", width: 400, height: 400, alt: profile.name }],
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
    { media: "(prefers-color-scheme: light)", color: "#f8f8f4" },
    { media: "(prefers-color-scheme: dark)", color: "#111318" },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <noscript>
          <style>{`.interactive{display:none!important}#sections{display:flex!important;position:static!important;flex-wrap:wrap}`}</style>
        </noscript>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
