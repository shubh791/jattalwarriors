import LandingHeader from '@/components/layout/LandingHeader';
import LandingFooter from '@/components/layout/LandingFooter';

export default function PublicLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#04080f' }}>
      <LandingHeader />
      {/* pt-16 compensates for fixed header height */}
      <main className="flex-1 pt-16">{children}</main>
      <LandingFooter />
    </div>
  );
}
