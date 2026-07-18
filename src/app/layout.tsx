import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Phú Quốc Jobs - Admin Dashboard",
  description: "Administrative Management Portal for Phu Quoc Jobs platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
