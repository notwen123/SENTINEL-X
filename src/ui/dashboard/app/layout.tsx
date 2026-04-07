import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';
import { Providers } from './providers';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'SENTINEL-X | Investor Dashboard',
  description: 'Verifiable Autonomous Hedge Fund Protocol',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased dark">
      <body className={`${inter.className} min-h-full bg-slate-950 text-slate-50 flex flex-col`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
