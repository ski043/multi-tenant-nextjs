import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { TenantNavbar } from "@/components/tenant-navbar";
import { getCurrentTenant } from "@/lib/tenant-cookie";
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
  title: "Multi-Tenant Blog with RavenDB",
  description: "Demonstrating multi-tenancy with RavenDB",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const currentTenantId = await getCurrentTenant();

  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <TenantNavbar currentTenantId={currentTenantId} />
        {children}
      </body>
    </html>
  );
}
