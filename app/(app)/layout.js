import Nav from '@/components/Nav';
import LifetimePromo from '@/components/LifetimePromo';
import Tour from '@/components/Tour';
import '../(flow)/onboarding/flow.css';

export default function AppLayout({ children }) {
  return (
    <div className="app-shell">
      <Nav />
      <LifetimePromo />
      <Tour />
      <main className="wrap">{children}</main>
    </div>
  );
}
