'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getCurrentUserSync, logout, hasRole } from '../utils/auth';
import { useRouter } from 'next/navigation';

interface NavbarProps {
  handleScrollTo: (sectionId: string) => void;
  onOpenRegistration?: (role?: 'learner' | 'instructor') => void;
  onOpenLogin?: () => void;
}

export default function Navbar({ handleScrollTo, onOpenRegistration, onOpenLogin }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    // Check if user is logged in on mount and when storage changes
    const checkUser = () => {
      const user = getCurrentUserSync();
      setCurrentUser(user);
    };
    
    checkUser();
    
    // Refresh user state when storage changes (e.g., after login/logout in another tab)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'komuniteach_current_user' || e.key === null) {
        checkUser();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    // Also check periodically (every 1 second) to catch login/logout in same tab
    // This is less efficient but ensures state is always up to date
    const interval = setInterval(() => {
      checkUser();
    }, 1000);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setScrollY(currentScrollY);
      setScrolled(currentScrollY > 30);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const calculateOpacity = () => {
    if (scrollY < 30) {
      return 0.6;
    }
    if (scrollY < 100) {
      return 0.6 + ((scrollY - 30) / 70) * 0.35;
    }
    return 0.95;
  };

  const opacity = calculateOpacity();
  const blurAmount = scrolled ? 12 : 4;

  const menuItems = [
    { id: 'home', label: 'Home' },
    { id: 'explore-communities', label: 'Communities' },
    { id: 'categories', label: 'Categories' },
    { id: 'how-it-works', label: 'How It Works' },
    { id: 'testimonials', label: 'Testimonials' },
  ];

  const handleMenuClick = (sectionId: string) => {
    handleScrollTo(sectionId);
    setMobileMenuOpen(false);
  };

  return (
    <nav 
      className="fixed top-0 left-0 right-0 border-b border-[#E5E7EB]/50 z-50 transition-all duration-300 ease-in-out w-full"
      style={{
        backgroundColor: `rgba(255, 255, 255, ${opacity})`,
        backdropFilter: `blur(${blurAmount}px)`,
        WebkitBackdropFilter: `blur(${blurAmount}px)`,
        boxShadow: scrolled 
          ? '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)' 
          : '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative flex justify-between items-center h-14 md:h-16">
          <div className="flex-shrink-0 z-10">
            <button 
              onClick={() => handleMenuClick('home')}
              className="text-lg sm:text-xl font-medium text-[#1F2A37] tracking-tight hover:text-[#2EC4B6] transition-colors"
              style={{ fontFamily: 'var(--font-outfit)' }}
            >
              KomuniTeach
            </button>
          </div>

          <div className="hidden lg:flex items-center justify-center space-x-6 absolute left-1/2 transform -translate-x-1/2">
            {menuItems.map((item) => (
              <button 
                key={item.id}
                onClick={() => handleMenuClick(item.id)}
                className="relative text-sm text-[#6B7280] hover:text-[#1F2A37] transition-colors font-normal tracking-wide group py-2 px-2 whitespace-nowrap"
                style={{ fontFamily: 'var(--font-nunito)' }}
              >
                {item.label}
                <span className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-0 h-0.5 bg-[#2EC4B6] group-hover:w-full transition-all duration-300 ease-out"></span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {currentUser ? (
              <>
                <span className="hidden lg:block text-sm text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
                  {currentUser.name}
                </span>
                {hasRole('learner') && (
                  <Link
                    href="/learner"
                    className="hidden lg:block text-[#6B7280] hover:text-[#1F2A37] transition-colors text-sm font-medium"
                    style={{ fontFamily: 'var(--font-nunito)' }}
                  >
                    Dashboard
                  </Link>
                )}
                {hasRole('instructor') && (
                  <Link
                    href="/instructor"
                    className="hidden lg:block text-[#6B7280] hover:text-[#1F2A37] transition-colors text-sm font-medium"
                    style={{ fontFamily: 'var(--font-nunito)' }}
                  >
                    Dashboard
                  </Link>
                )}
                {hasRole('admin') && (
                  <Link
                    href="/admin"
                    className="hidden lg:block text-[#6B7280] hover:text-[#1F2A37] transition-colors text-sm font-medium"
                    style={{ fontFamily: 'var(--font-nunito)' }}
                  >
                    Admin
                  </Link>
                )}
                <button
                  onClick={async () => {
                    await logout();
                    setCurrentUser(null);
                    router.push('/');
                  }}
                  className="hidden lg:block text-[#6B7280] hover:text-[#1F2A37] transition-colors text-sm font-medium"
                  style={{ fontFamily: 'var(--font-nunito)' }}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => onOpenLogin?.()}
                  className="hidden lg:block text-[#6B7280] hover:text-[#1F2A37] transition-colors text-sm font-medium"
                  style={{ fontFamily: 'var(--font-nunito)' }}
                >
                  Sign In
                </button>
                <button
                  onClick={() => onOpenRegistration?.('instructor')}
                  className="hidden lg:block bg-[#2EC4B6] text-white px-4 py-1.5 rounded-md hover:bg-[#26A69A] transition-all text-sm font-medium z-10 shadow-md hover:shadow-lg"
                  style={{ fontFamily: 'var(--font-nunito)' }}
                >
                  Join as Instructor
                </button>
              </>
            )}
            <div className="lg:hidden flex items-center">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="relative w-8 h-8 flex flex-col items-center justify-center focus:outline-none"
                aria-label="Toggle menu"
                aria-expanded={mobileMenuOpen}
              >
                <span
                  className={`absolute w-5 h-px bg-[#111827] transition-all duration-300 ease-in-out ${
                    mobileMenuOpen
                      ? 'rotate-45 translate-y-0'
                      : '-translate-y-1.5'
                  }`}
                />
                <span
                  className={`absolute w-5 h-px bg-[#111827] transition-all duration-300 ease-in-out ${
                    mobileMenuOpen ? 'opacity-0' : 'opacity-100'
                  }`}
                />
                <span
                  className={`absolute w-5 h-px bg-[#111827] transition-all duration-300 ease-in-out ${
                    mobileMenuOpen
                      ? '-rotate-45 translate-y-0'
                      : 'translate-y-1.5'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        <div
          className={`lg:hidden overflow-hidden transition-all duration-300 ease-in-out ${
            mobileMenuOpen
              ? 'max-h-80 opacity-100 pb-4'
              : 'max-h-0 opacity-0 pb-0'
          }`}
        >
          <div className="border-t border-[#E5E7EB]/50 mt-2 pt-4 space-y-2">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleMenuClick(item.id)}
                className="block w-full text-left text-sm text-[#6B7280] hover:text-[#1F2A37] transition-colors py-2 font-normal"
                style={{ fontFamily: 'var(--font-nunito)' }}
              >
                {item.label}
              </button>
            ))}
            {currentUser ? (
              <>
                <div className="px-4 py-2 text-sm text-[#6B7280] border-b border-[#E5E7EB] mb-2" style={{ fontFamily: 'var(--font-nunito)' }}>
                  {currentUser.name}
                </div>
                {hasRole('learner') && (
                  <Link
                    href="/learner"
                    className="block w-full border-2 border-[#E5E7EB] text-[#1F2A37] px-4 py-2 rounded-md hover:border-[#2EC4B6] hover:text-[#2EC4B6] transition-all text-sm font-medium text-center"
                    style={{ fontFamily: 'var(--font-nunito)' }}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Dashboard
                  </Link>
                )}
                {hasRole('instructor') && (
                  <Link
                    href="/instructor"
                    className="block w-full border-2 border-[#E5E7EB] text-[#1F2A37] px-4 py-2 rounded-md hover:border-[#2EC4B6] hover:text-[#2EC4B6] transition-all text-sm font-medium text-center"
                    style={{ fontFamily: 'var(--font-nunito)' }}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Dashboard
                  </Link>
                )}
                {hasRole('admin') && (
                  <Link
                    href="/admin"
                    className="block w-full border-2 border-[#E5E7EB] text-[#1F2A37] px-4 py-2 rounded-md hover:border-[#2EC4B6] hover:text-[#2EC4B6] transition-all text-sm font-medium text-center"
                    style={{ fontFamily: 'var(--font-nunito)' }}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Admin
                  </Link>
                )}
                <button
                  onClick={async () => {
                    await logout();
                    setCurrentUser(null);
                    setMobileMenuOpen(false);
                    router.push('/');
                  }}
                  className="w-full border-2 border-[#FF6B6B] text-[#FF6B6B] px-4 py-2 rounded-md hover:bg-[#FFE0E0] transition-all text-sm font-medium mt-2"
                  style={{ fontFamily: 'var(--font-nunito)' }}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => {
                    onOpenLogin?.();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full border-2 border-[#E5E7EB] text-[#1F2A37] px-4 py-2 rounded-md hover:border-[#2EC4B6] hover:text-[#2EC4B6] transition-all text-sm font-medium mt-2"
                  style={{ fontFamily: 'var(--font-nunito)' }}
                >
                  Sign In
                </button>
                <button
                  onClick={() => {
                    onOpenRegistration?.('instructor');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full bg-[#2EC4B6] text-white px-4 py-2 rounded-md hover:bg-[#26A69A] transition-all text-sm font-medium mt-2 shadow-md hover:shadow-lg"
                  style={{ fontFamily: 'var(--font-nunito)' }}
                >
                  Join as Instructor
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
