import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: "THE ART OF COFFEE — From Bean to Bliss",
  description:
    "From bean to bliss — a world within every cup. An editorial, sensory coffee house experience.",
  openGraph: {
    title: "THE ART OF COFFEE — From Bean to Bliss",
    description:
      "From bean to bliss — a world within every cup. Explore our signature menu, space, and table reservations.",
    type: "website",
    locale: "en_US",
    siteName: "The Art of Coffee",
  },
  twitter: {
    card: "summary_large_image",
    title: "THE ART OF COFFEE — From Bean to Bliss",
    description:
      "From bean to bliss — a world within every cup.",
  },
};

const CAFE_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "CafeOrCoffeeShop",
  name: "[PLACEHOLDER] The Art of Coffee",
  description:
    "From bean to bliss — a world within every cup. Specialty coffee house and tasting bar.",
  url: "https://theartofcoffee.example",
  telephone: "[PLACEHOLDER] +1-503-555-0148",
  priceRange: "$$",
  servesCuisine: "Specialty Coffee, Pour-Over, Tea",
  address: {
    "@type": "PostalAddress",
    streetAddress: "[PLACEHOLDER] 214 Walnut Row, Suite B",
    addressLocality: "[PLACEHOLDER] Portland",
    addressRegion: "[PLACEHOLDER] OR",
    postalCode: "[PLACEHOLDER] 97209",
    addressCountry: "US",
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "07:00",
      closes: "18:00",
    },
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Saturday"],
      opens: "08:00",
      closes: "19:00",
    },
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Sunday"],
      opens: "08:00",
      closes: "17:00",
    },
  ],
};

export const viewport: Viewport = {
  themeColor: "#171411",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${manrope.variable} h-full`}
    >
      <body className="min-h-full bg-obsidian text-cream antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(CAFE_JSON_LD) }}
        />
        {children}
      </body>
    </html>
  );
}
