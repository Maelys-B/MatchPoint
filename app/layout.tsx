import type { Metadata } from "next";
import { Space_Grotesk, Inter} from "next/font/google";
import "./globals.css";
import { getSlamTheme } from "@/lib/theme"

import { cacheLife } from "next/cache";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MatchPoint",
  description:
    "Résultats, tableaux et classements des tournois du Grand Chelem de tennis.",
};

async function getCurrentTheme() {
  "use cache";
  cacheLife("hours");
  return getSlamTheme(new Date());
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const theme = await getCurrentTheme()
  return (
    <html
      lang="fr"
      data-slam={theme}
      className={`${spaceGrotesk.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
