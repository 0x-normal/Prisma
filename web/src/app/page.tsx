import { WalletProvider } from '@/context/WalletContext';
import Hero from '@/components/Hero';
import About from '@/components/About';
import Features from '@/components/Features';
import TryIt from '@/components/TryIt';

export default function Home() {
  return (
    <WalletProvider>
      <main className="bg-black">
        <Hero />
        <About />
        <div id="consensus">
          <Features />
        </div>
        <TryIt />
        <footer className="border-t border-white/5 bg-black px-6 py-10 text-center">
          <p className="text-xs text-gray-600">
            Prisma — AI email replies, decided by GenLayer Optimistic Democracy.
          </p>
        </footer>
      </main>
    </WalletProvider>
  );
}
