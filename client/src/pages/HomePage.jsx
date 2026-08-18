import { Navbar } from '../components/Navbar';
import { ScrollProgress } from '../components/ScrollProgress';
import { StoreModal } from '../components/StoreModal';
import { Benefits } from '../sections/Benefits';
import { Footer } from '../sections/Footer';
import { Hero } from '../sections/Hero';
import { JoinNetwork } from '../sections/JoinNetwork';
import { LiveSites } from '../sections/LiveSites';
import { Network } from '../sections/Network';

export function HomePage() {
  return (
    <>
      <ScrollProgress />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-90 focus:bg-signal focus:px-4 focus:py-2 focus:font-semibold focus:text-on-signal"
      >
        Skip to content
      </a>

      <Navbar />

      <main id="main">
        <Hero />
        <Network />
        <Benefits />
        <LiveSites />
        <JoinNetwork />
      </main>

      <Footer />

      <StoreModal />
    </>
  );
}
