import type { Metadata } from "next";
import "./globals.css";
import { primaryFont } from "./fonts";
import NavBar from "./components/navbar";
import { Toaster } from "sonner";
import ScavoverOverlay from "./components/scav-over-overlay";
import GitCommitOverlay from "./components/git-commit-overlay";

export const metadata: Metadata = {
  title: "Winter Hunt 2026-2027",
  description: "Scavenger hunt website for TJ Winter Hunt 2026-2027",
  metadataBase: new URL("https://hunt.tjhsst.edu"),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${primaryFont.className} font-semibold tracking-snug text-text-primary h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ScavoverOverlay/>
        <GitCommitOverlay/>
        <NavBar/> 
        {children}
        <Toaster richColors toastOptions={{
          unstyled: false,
          classNames: {
            
          }
        }}/>
      </body>
    </html>
  );
}
