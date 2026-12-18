import React, { useEffect } from 'react';
import { LanguageProvider } from './i18n/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ServicesSection } from './components/ServicesSection';
import { FairyRealmShowcase } from './components/FairyRealmShowcase';
import { AboutSection } from './components/AboutSection';
import { InsightsSection } from './components/InsightsSection';
import { AudioVaultSection } from './components/AudioVaultSection';
import { ProcessSection } from './components/ProcessSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { PromoBanner } from './components/PromoBanner';

export function App() {
  useEffect(() => {
    const clean = window.location.pathname.replace(/\/+$/, '');
    const sectionMap: Record<string, string> = {
      '/about': 'ueber-mich',
      '/ueber-mich': 'ueber-mich',
      '/contact': 'kontakt',
      '/kontakt': 'kontakt',
      '/audios': 'audio-bereich',
      '/audio': 'audio-bereich',
      '/login': 'audio-bereich',
    };
    const targetId = sectionMap[clean];
    if (targetId) {
      window.requestAnimationFrame(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }, []);

  return (
    <ErrorBoundary>
      <LanguageProvider>
        <AuthProvider>
          <div className="min-h-screen bg-[#FAF9FC] text-[#1D162B] flex flex-col">
            <Navbar />
            <main className="flex-1">
              <PromoBanner />
              <HeroSection />
              <ServicesSection />
              <FairyRealmShowcase />
              <AboutSection />
              <InsightsSection />
              <AudioVaultSection />
              <ProcessSection />
              <ContactSection />
            </main>
            <Footer />
          </div>
        </AuthProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}

export default App;
