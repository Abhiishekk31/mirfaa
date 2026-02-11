import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Mirfa Secure Transactions',
  description: 'Envelope Encryption with AES-256-GCM',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
