import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { BreathingSection } from './components/BreathingSection';
import { MoodSection } from './components/MoodSection';
import { UnderstandMindSection } from './components/UnderstandMindSection';
import { HabitsSection } from './components/HabitsSection';
import { JournalSection } from './components/JournalSection';
import { SoundscapeSection } from './components/SoundscapeSection';
import { AffirmationCarousel } from './components/AffirmationCarousel';
import { FAQSection } from './components/FAQSection';
import { GetHelpSection } from './components/GetHelpSection';
import { Footer } from './components/Footer';
import { AuthModal } from './components/AuthModal';
import { AccountModal } from './components/AccountModal';
import { useAuth } from './context/AuthContext';

export function App() {
  const { showAuthPrompt, closeAuthModal, featureAttempted } = useAuth();
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);

  return (
    <div className="min-h-screen relative flex flex-col justify-between selection:bg-serene-lavender/30">
      <Navbar
        onOpenAccount={() => setShowAccountModal(true)}
        onOpenHelp={() => {
          const el = document.getElementById('resources');
          el?.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      <main className="flex-1">
        <HeroSection
          onOpenBreathing={() => {
            document.getElementById('breathing')?.scrollIntoView({ behavior: 'smooth' });
          }}
          onOpenExplore={() => {
            document.getElementById('mind')?.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        <BreathingSection />
        <MoodSection />
        <UnderstandMindSection />
        <HabitsSection />
        <JournalSection />
        <SoundscapeSection />
        <AffirmationCarousel />
        <FAQSection />
        <GetHelpSection />
      </main>

      <Footer
        onOpenHelp={() => {
          document.getElementById('resources')?.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* Global Modals */}
      <AuthModal
        isOpen={showAuthPrompt}
        onClose={closeAuthModal}
        featureContext={featureAttempted}
      />

      <AccountModal
        isOpen={showAccountModal}
        onClose={() => setShowAccountModal(false)}
      />
    </div>
  );
}

export default App;
