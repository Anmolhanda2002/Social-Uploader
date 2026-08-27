import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "SocialPulse — Social Publisher",
  description: "Publish content to all your connected social platforms."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
