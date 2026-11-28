import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AuthProvider } from "@/context/AuthContext";
import { LicenseProvider } from "@/context/LicenseContext";
import Navbar from "@/components/Navbar";
import RouteGuard from "@/components/RouteGuard";
import SessionExpiredHandler from "@/components/SessionExpiredHandler";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Gestión de Préstamos",
  description: "Sistema de gestión de préstamos, clientes y pagos.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-slate-50 text-slate-900 flex flex-col">
        <LicenseProvider>
          <AuthProvider>
            <SessionExpiredHandler />
            <Navbar />
            <main className="flex-1">
              <RouteGuard>{children}</RouteGuard>
            </main>
          </AuthProvider>
        </LicenseProvider>
      </body>
    </html>
  );
}