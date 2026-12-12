import Nav from '@/components/Nav';

export default function AppLayout({ children }) {
  return (
    <div className="app-shell">
      <Nav />
      <main className="wrap">{children}</main>
    </div>
  );
}
