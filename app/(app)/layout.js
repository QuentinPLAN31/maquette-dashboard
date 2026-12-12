import Nav from '@/components/Nav';
import LifetimePromo from '@/components/LifetimePromo';
import '../(flow)/onboarding/flow.css';

export default function AppLayout({ children }) {
  return (
    <div className="app-shell">
      <Nav />
      <LifetimePromo />
      <main className="wrap">{children}</main>
    </div>
  );
}
