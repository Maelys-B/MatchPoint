import { Suspense } from "react";
import type { Metadata } from "next";
import { Space_Grotesk, Inter} from "next/font/google";
import "./globals.css";
import { THEME_SCRIPT, getSlamTheme } from "@/lib/theme"
import Header from "@/components/Header"
import Footer from "@/components/Footer"
import { cacheLife } from "next/cache";
import TennisNav from "@/components/TennisNav"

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
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${inter.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        <Header autoTheme={theme} />
        <Suspense fallback={<div aria-hidden="true" className="h-24" />}>
          <TennisNav />
        </Suspense>
        <main id="contenu" className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
