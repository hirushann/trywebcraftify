import type { Metadata, Viewport } from "next";
import { Rethink_Sans } from "next/font/google";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import Rails from "@/components/Rails";
import SmoothScroll from "@/components/SmoothScroll";
import { products } from "@/data/products";
import { contact, LIVE, site } from "@/data/site";
import { work } from "@/data/work";
import { organizationId } from "@/lib/meta";
import "./globals.css";

const font = Rethink_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.name,
  description: site.description,
  robots: LIVE ? { index: true, follow: true } : { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#c4d6ff" };

// Before the first paint: say that scripts run, so the ride can take its full height without a jump.
const boot = `document.documentElement.classList.add("js");if(!window.WebGL2RenderingContext)document.documentElement.classList.add("nogl")`;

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
    <html lang="en" className={font.variable} suppressHydrationWarning>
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
          <Rails />
        </main>
        <Footer />
        <SmoothScroll />
        <JsonLd data={organization} />
      </body>
    </html>
  );
}
