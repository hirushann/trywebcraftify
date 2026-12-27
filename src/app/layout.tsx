import type { Metadata, Viewport } from "next";
import { Red_Hat_Display, Red_Hat_Text } from "next/font/google";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import { products } from "@/data/products";
import { contact, LIVE, site } from "@/data/site";
import { work } from "@/data/work";
import { organizationId } from "@/lib/meta";
import "./globals.css";

// Headings, names and big figures.
const display = Red_Hat_Display({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-display", display: "swap" });
// All other text.
const text = Red_Hat_Text({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-text", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.name,
  description: site.description,
  robots: LIVE ? { index: true, follow: true } : { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#ffffff" };

// Before the first paint: say that scripts run. Without them every service stands open and the plan has a plain send button.
const boot = `document.documentElement.classList.add("js")`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": organizationId,
    name: site.name,
    url: `${site.url}/`,
    logo: `${site.url}/wc/logo.webp`,
    description: site.description,
    ...(contact.email && { email: contact.email }),
    ...(contact.phone && { telephone: contact.phone }),
    ...(contact.address && { address: contact.address }),
    ...((contact.linkedin || contact.facebook || contact.instagram) && {
      sameAs: [contact.linkedin, contact.facebook, contact.instagram].filter(Boolean),
    }),
  };

  return (
    <html lang="en" className={`${display.variable} ${text.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>
        <a className="skipMain" href="#main">
          Skip to content
        </a>
        <Header hasProducts={products.length > 0} hasWork={work.length > 0} />
        <main id="main">
          {children}
        </main>
        <Footer />
        <JsonLd data={organization} />
      </body>
    </html>
  );
}
