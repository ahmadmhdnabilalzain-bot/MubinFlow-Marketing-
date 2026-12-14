import type { Metadata } from 'next';
import '../../shared/styles.css';
import Stage from './Stage';

export const metadata: Metadata = {
  title: { default: 'Atelier Demo', template: '%s · Atelier Demo' },
  description: 'Persistent scene across App Router navigations.',
};

type Props = { children: React.ReactNode };

export default function RootLayout({ children }: Props) {
  return (
    <html lang="en">
      <body><Stage>{children}</Stage></body>
    </html>
  );
}
