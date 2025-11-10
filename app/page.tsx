'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import ExploreCommunities from './components/ExploreCommunities';
import HowItWorks from './components/HowItWorks';
import CommunitySection from './components/CommunitySection';
import CommunityForumSection from './components/CommunityForumSection';
import CTASection from './components/CTASection';
import Footer from './components/Footer';
import RegistrationModal from './components/RegistrationModal';
import LoginModal from './components/LoginModal';
import { handleScrollTo } from './utils/scrollUtils';

export default function Home() {
  const [isRegistrationOpen, setIsRegistrationOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [registrationRole, setRegistrationRole] = useState<'learner' | 'instructor'>('learner');
  const searchParams = useSearchParams();

  useEffect(() => {
    if (typeof window === 'undefined' || !searchParams) return;

    const shouldOpenLogin =
      searchParams.get('openLogin') === '1' ||
      searchParams.get('openLogin')?.toLowerCase() === 'true';

    if (shouldOpenLogin) {
      setIsLoginOpen(true);

      const newParams = new URLSearchParams(searchParams.toString());
      newParams.delete('openLogin');
      const newQuery = newParams.toString();
      const newUrl = `${window.location.pathname}${newQuery ? `?${newQuery}` : ''}`;
      window.history.replaceState({}, '', newUrl);
    }
  }, [searchParams]);

  const handleOpenRegistration = (role: 'learner' | 'instructor' = 'learner') => {
    setRegistrationRole(role);
    setIsRegistrationOpen(true);
  };

  const handleOpenLogin = () => {
    setIsLoginOpen(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F7F9FA] via-[#F7F9FA] to-[#F7F9FA]">
      <Navbar handleScrollTo={handleScrollTo} onOpenRegistration={handleOpenRegistration} onOpenLogin={handleOpenLogin} />
      <HeroSection onOpenRegistration={handleOpenRegistration} />
      <ExploreCommunities />
      <CommunityForumSection />
      <HowItWorks />
      <CommunitySection onOpenRegistration={handleOpenRegistration} />
      <CTASection onOpenRegistration={handleOpenRegistration} />
      <Footer handleScrollTo={handleScrollTo} />
      <RegistrationModal 
        isOpen={isRegistrationOpen} 
        onClose={() => setIsRegistrationOpen(false)}
        defaultRole={registrationRole}
        onSwitchToLogin={handleOpenLogin}
      />
      <LoginModal 
        isOpen={isLoginOpen} 
        onClose={() => setIsLoginOpen(false)}
        onSwitchToRegister={() => handleOpenRegistration('learner')}
      />
    </div>
  );
}