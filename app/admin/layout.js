import './admin.css';

// The works dashboard. Its own root layout: none of the site's chrome, fonts or scripts.
export const metadata = {
  title: 'Works dashboard · Mila Knight',
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }) {
  return (
    <html lang="en">
      <body className="adm">{children}</body>
    </html>
  );
}
