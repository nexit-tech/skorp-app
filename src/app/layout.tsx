import type { Metadata, Viewport } from "next";
import { Permanent_Marker, Fira_Code } from "next/font/google";
import "./globals.css";

const permanentMarker = Permanent_Marker({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const firaCode = Fira_Code({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Skorpion Gamer | Partners Access",
  description: "Sistema de validação e acesso exclusivo para parceiros.",
  icons: {
    icon: "/skorp.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#0f0f0f",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className={`${permanentMarker.variable} ${firaCode.variable}`}>
        {children}
      </body>
    </html>
  );
}