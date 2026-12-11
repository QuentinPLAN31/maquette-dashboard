import './site.css';
import LangProvider from '@/components/LangProvider';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';

export default function SiteLayout({ children }) {
  return (
    <LangProvider>
      <div className="site">
        <SiteHeader />
        {children}
        <SiteFooter />
      </div>
    </LangProvider>
  );
}
