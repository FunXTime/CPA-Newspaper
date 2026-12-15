import localFont from "next/font/local";
import Telemetry from "@/components/Telemetry";
import "./globals.css";

const akira = localFont({
  src: "../public/fonts/AkiraExpanded-SuperBold.ttf",
  variable: "--font-akira",
  display: "swap"
});

const burbank = localFont({
  src: [
    {
      path: "../public/fonts/BurbankSmall-Medium.otf",
      weight: "500",
      style: "medium",
    },
    {
      path: "../public/fonts/BurbankSmall-Bold.otf",
      weight: "700",
      style: "bold",
    },
  ],
  variable: "--font-burbank",
});

const myriad = localFont({
  src: [
    {
      path: "../public/fonts/MyriadPro-Regular.otf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/MyriadPro-Bold.otf",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-myriad",
});

const siteURL = "https://cpa-newspaper.vercel.app";

export const viewport = {
  themeColor: "#27384d"
};

export const metadata = {
  title: "The Army Gazette",
  description: "The monthly gazette at Club Penguin Armies",
  openGraph: {
    title: "The Army Gazette: The Club Penguin Armies Newspaper",
    description: "The monthly gazette at cparmies.org. The original Club Penguin Armies newspaper.",
    url: siteURL,
    siteName: "The Army Gazette",
    images: [
      {
        url: "/icons/apple-icon.png",
        width: 180,
        height: 180,
        alt: "Club Penguin's classic newspaper icon",
      },
    ],
    locale: "en_US",
    type: "website"
  },
  twitter: {
    card: "summary"
  },
  metadataBase: new URL(siteURL)
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${akira.variable} ${burbank.variable} ${myriad.variable} antialiased`}>
        <div className="min-h-full flex flex-col overflow-hidden bg-base">
          <main>
            {children}
          </main>
        </div>

        <Telemetry />
      </body>
    </html>
  );
}
