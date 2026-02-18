import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";

export const metadata: Metadata = {
  title: 'Meteovault - Hyper-Local Weather Intelligence',
  description: 'Meteovault provides real-time hyper-local weather forecasts, detailed hourly updates, and accurate 7-day outlooks. Your secure vault for atmospheric data.',
  keywords: ['weather', 'forecast', 'meteovault', 'local weather', 'hourly forecast', 'meteorology'],
  authors: [{ name: 'Meteovault Team' }],
  openGraph: {
    title: 'Meteovault - Advanced Weather Dashboard',
    description: 'Get precise weather data with Meteovault. Glanceable, fast, and accurate.',
    type: 'website',
  },
  robots: 'index, follow',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;700&display=swap" rel="stylesheet" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Meteovault" />
      </head>
      <body className="font-body antialiased">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
