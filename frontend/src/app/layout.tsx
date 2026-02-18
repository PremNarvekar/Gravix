import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Providers from '@/components/shared/Providers';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: {
    default: 'Gravix – AI-Powered Fitness',
    template: '%s | Gravix',
  },
  description:
    'Gravix is an AI-powered fitness platform that generates personalized workout plans, tracks your progress, and gamifies your fitness journey.',
  keywords: ['fitness', 'workout', 'AI', 'tracker', 'gym', 'gamification'],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
