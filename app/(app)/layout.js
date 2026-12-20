import Nav from '@/components/Nav';
import LifetimePromo from '@/components/LifetimePromo';
import Tour from '@/components/Tour';
import DigestSync from '@/components/DigestSync';
import AuthGate from '@/components/AuthGate';
import '../(flow)/onboarding/flow.css';

export default function AppLayout({ children }) {
  return (
    <AuthGate>
      <div className="app-shell">
        <Nav />
        <LifetimePromo />
        <Tour />
        <DigestSync />
        <main className="wrap">{children}</main>
      </div>
    </AuthGate>
  );
}
