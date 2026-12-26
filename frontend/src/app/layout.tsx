import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Airbnb Admin Panel',
  description: 'Manage hotels, stays, bookings, hosts, reviews, categories, PostgreSQL & Redis cache.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
