import type { Metadata } from "next";
import "./globals.css";
import { primaryFont } from "./fonts";
import NavBar from "./components/navbar";
import { Toaster } from "sonner";
import ScavoverOverlay from "./components/scav-over-overlay";

export const metadata: Metadata = {
  title: "Scav Hunt",
  description: "Cool Site",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${primaryFont.className} font-semibold tracking-snug text-text-primary h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ScavoverOverlay/>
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
