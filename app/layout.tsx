import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "dischess",
  description: "Disc Golf + Chess hybrid game",
  viewport: "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
    >
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
