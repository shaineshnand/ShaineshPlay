import type { Metadata } from 'next';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { ProgressProvider } from '@/components/ProgressProvider';
import { WatchlistProvider } from '@/components/WatchlistProvider';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'ShaineshPlay',
    template: '%s · ShaineshPlay',
  },
  description: 'Watch classic films on ShaineshPlay.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <WatchlistProvider>
          <ProgressProvider>
            <Navbar />
            {children}
            <Footer />
          </ProgressProvider>
        </WatchlistProvider>
      </body>
    </html>
  );
}
