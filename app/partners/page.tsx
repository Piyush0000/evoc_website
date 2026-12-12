import type { Metadata } from 'next';
import PartnersClient from './PartnersClient';

export const metadata: Metadata = {
  title: 'Partner Program: Grow Together, Earn Together | EVOC Labs',
  description:
    'Refer D2C brands to EVOC Labs and earn up to ₹25,000 per merchant. Free to join, no demos to run, a dedicated partner manager and clear statements.',
  alternates: {
    canonical: 'https://www.evoclabs.com/partners',
  },
  openGraph: {
    title: 'EVOC Labs Partner Program',
    description:
      'Turn your network into a revenue opportunity. You introduce, EVOC executes, and you earn as your merchants grow.',
    url: 'https://www.evoclabs.com/partners',
    type: 'website',
  },
};

export default function PartnersPage() {
  return <PartnersClient />;
}
