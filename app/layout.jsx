import './style.css';

export const metadata = {
  title: 'Dumanjug PWD | Membership demo',
  description: 'Accessible bilingual community membership registration demonstration',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#12372d',
};

export default function Layout({ children }) {
  return (
    <html lang="ceb">
      <body>{children}</body>
    </html>
  );
}
