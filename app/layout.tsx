import type { Metadata, Viewport } from "next";
import { Syne, DM_Sans } from "next/font/google";
import "./globals.css";

/**
 * FONT PAIR SELECTION
 *
 * Option A: Geist (heading) + Inter (body)
 *   → Clean, Apple-like, safe. Good for SaaS.
 *   → Rejected: too corporate / enterprise-feeling.
 *
 * Option B (WINNER): Syne (heading) + DM Sans (body)
 *   → Syne: wide, heavy, modern — commands attention at large sizes in ads.
 *     Perfect for the ACTION FIGURE BOX wordmark and hero headline.
 *   → DM Sans: clean, highly legible at 12–14px. Great for UI copy and FAQs.
 *   → Together: premium streetwear / consumer brand feel. Converts on TikTok.
 */

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-syne",
  display: "swap",
  weight: ["400", "600", "700", "800"],
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
  weight: ["300", "400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Action Figure Box — Turn Your Face Into a Real Action Figure",
  description:
    "Upload a selfie. Pick your role. Get a photoreal blister-pack action figure in under 60 seconds. As seen on TikTok.",
  keywords: [
    "action figure",
    "custom action figure",
    "blister pack art",
    "personalized toy",
    "AI action figure",
  ],
  openGraph: {
    title: "Action Figure Box",
    description: "Turn your face into a real action figure",
    images: ["/og-image.jpg"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Action Figure Box",
    description: "Turn your face into a real action figure",
    images: ["/og-image.jpg"],
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "AFB",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#05050F",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${syne.variable} ${dmSans.variable}`}>
      <body className="min-h-screen bg-base font-body antialiased">
        {children}
      </body>
    </html>
  );
}
