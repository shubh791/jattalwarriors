import { ClerkProvider } from '@clerk/nextjs';
import { Toaster } from 'react-hot-toast';
import './globals.css';

export const metadata = {
  metadataBase: new URL('https://jattalwarriors.com'),
  title: {
    default: 'Jattal Warriors - Real-Time Cricket Fan Chat',
    template: '%s | Jattal Warriors',
  },
  description:
    'Join live cricket fan chat, pick Team Pannu or Team Gourav, and battle in real-time rooms with instant updates.',
  keywords: [
    'cricket chat',
    'live cricket fans',
    'team pannu',
    'team gourav',
    'real-time sports chat',
    'jattal warriors',
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Jattal Warriors - Real-Time Cricket Fan Chat',
    description:
      'Pick your side, chat live, and join the ultimate fan rivalry with instant team rooms.',
    url: '/',
    siteName: 'Jattal Warriors',
    type: 'website',
    images: [
      {
        url: '/icon.svg',
        width: 512,
        height: 512,
        alt: 'Jattal Warriors icon',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Jattal Warriors - Real-Time Cricket Fan Chat',
    description: 'Join Team Pannu or Team Gourav and chat live during every match moment.',
    images: ['/icon.svg'],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: '/icon.svg',
    shortcut: '/icon.svg',
    apple: '/icon.svg',
  },
  manifest: '/manifest.webmanifest',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#04080f',
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      signInForceRedirectUrl="/home"
      signUpForceRedirectUrl="/home"
    >
      <html lang="en">
        <body>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#1a2236',
                color: '#f1f5f9',
                border: '1px solid rgba(245,158,11,0.3)',
              },
            }}
          />
        </body>
      </html>
    </ClerkProvider>
  );
}
