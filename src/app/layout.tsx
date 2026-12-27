import type { Metadata } from "next";
import {
  Geist,
  Geist_Mono,
  Oswald,
  Plus_Jakarta_Sans,
  Poppins,
  Syne,
} from "next/font/google";
import { HydrationMark } from "@/components/motion/HydrationMark";
import { PopupProvider } from "@/components/ui/PopupProvider";
import { BRAND_NAME } from "@/lib/brand";
import { SITE_DESCRIPTION, SITE_URL } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const poppins = Poppins({
  variable: "--font-poppins-src",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const oswald = Oswald({
  variable: "--font-oswald-src",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta-src",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: BRAND_NAME,
    template: `%s · ${BRAND_NAME}`,
  },
  description: SITE_DESCRIPTION,
  icons: {
    icon: "/icon.png",
    shortcut: "/icon.png",
    apple: "/apple-icon.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${syne.variable} ${poppins.variable} ${oswald.variable} ${jakarta.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body
        className="flex min-h-full flex-col bg-black text-white"
        suppressHydrationWarning
      >
        <script
          dangerouslySetInnerHTML={{
            __html:
              'window.setTimeout(function(){if(document.documentElement.getAttribute("data-hydrated")!=="true"){document.documentElement.classList.add("force-visible")}},1800)',
          }}
        />
        <HydrationMark />
        <PopupProvider>{children}</PopupProvider>
      </body>
    </html>
  );
}
