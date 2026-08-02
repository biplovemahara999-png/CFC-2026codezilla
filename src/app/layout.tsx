import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

// Ensure this path points correctly to your FeedbackUI file
import { FeedbackProvider } from './components/FeedbackUI';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'SahayogCare - AI Healthcare & Smart Rehabilitation',
  description: 'Your AI healthcare companion and physical therapy assistant',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <FeedbackProvider>
          {children}
        </FeedbackProvider>
      </body>
    </html>
  );
}