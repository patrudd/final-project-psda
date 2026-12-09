import { Navbar } from '../components/landing/Navbar';
import { Hero } from '../components/landing/Hero';
import { BentoModules } from '../components/landing/BentoModules';
import { FeatureStrip } from '../components/landing/FeatureStrip';
import { Footer } from '../components/landing/Footer';

export function LandingPage({ onOpenPalette }: { onOpenPalette?: () => void }) {
  return (
    <div className="min-h-screen bg-[#08090A] text-[#F7F8F8]">
      <Navbar onOpenPalette={onOpenPalette} />
      <main>
        <Hero />
        <BentoModules />
        <FeatureStrip />
      </main>
      <Footer />
    </div>
  );
}
