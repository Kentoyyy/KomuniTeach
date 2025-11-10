'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { getCurrentUser, logout, hasRole } from '../utils/auth';
import MessageNotification from '../components/MessageNotification';
import Avatar from '../components/Avatar';

export default function LearnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    // Check if user is authenticated and has learner role
    const checkAuth = async () => {
      const user = await getCurrentUser();
      
      if (!user) {
        router.push('/');
        return;
      }

      if (!hasRole('learner') && !hasRole('admin')) {
        router.push('/');
        return;
      }

      setCurrentUser(user);
    };
    checkAuth();
  }, [router]);

  const menuItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      href: '/learner',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
    },
    {
      id: 'bookings',
      label: 'My Bookings',
      href: '/learner/bookings',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      id: 'achievements',
      label: 'Achievements',
      href: '/learner/achievements',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
        </svg>
      ),
    },
    {
      id: 'purchases',
      label: 'My Purchases',
      href: '/learner/purchases',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
        </svg>
      ),
    },
    {
      id: 'community',
      label: 'Community Forum',
      href: '/learner/community',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
        </svg>
      ),
    },
    {
      id: 'messages',
      label: 'Messages',
      href: '/learner/messages',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      id: 'profile',
      label: 'Profile Settings',
      href: '/learner/profile',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      ),
    },
  ];

  const isActive = (href: string) => {
    if (href === '/learner') {
      return pathname === '/learner';
    }
    return pathname?.startsWith(href);
  };

  return (
    <div className="min-h-screen bg-[#F7F9FA]">
      {/* Top Navigation Bar */}
      <nav className="bg-white border-b border-[#E5E7EB] sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden p-2 rounded-md text-[#6B7280] hover:text-[#1F2A37] hover:bg-[#F7F9FA]"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <Link href="/" className="text-xl font-semibold text-[#1F2A37] hover:text-[#2EC4B6] transition-colors" style={{ fontFamily: 'var(--font-outfit)' }}>
                KomuniTeach
              </Link>
              <span className="hidden sm:inline text-sm text-[#6B7280]">/ Learner</span>
            </div>
            <div className="flex items-center gap-4">
              {currentUser && (
                <>
                  <span className="text-sm text-[#6B7280]" style={{ fontFamily: 'var(--font-nunito)' }}>
                    {currentUser.name}
                  </span>
                  <div className="relative">
                    <MessageNotification currentUserId={currentUser.id} role={currentUser.role} />
                  </div>
                </>
              )}
              <Link
                href="/"
                className="text-sm text-[#6B7280] hover:text-[#1F2A37] transition-colors"
                style={{ fontFamily: 'var(--font-nunito)' }}
                onClick={(e) => {
                  // Don't prevent navigation, session should persist via cookie
                }}
              >
                Browse Classes
              </Link>
              <Avatar 
                name={currentUser?.name || 'Learner'} 
                email={currentUser?.email}
                size="sm"
              />
            </div>
          </div>
        </div>
      </nav>

      <div className="flex">
        {/* Sidebar */}
        <aside
          className={`fixed lg:static inset-y-0 left-0 z-30 w-64 bg-white border-r border-[#E5E7EB] transform ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          } transition-transform duration-300 ease-in-out lg:translate-x-0`}
        >
          <div className="h-full flex flex-col pt-4 pb-4">
            <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
              {menuItems.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                      active
                        ? 'bg-gradient-to-r from-[#2EC4B6] to-[#26A69A] text-white shadow-md'
                        : 'text-[#6B7280] hover:bg-[#F7F9FA] hover:text-[#1F2A37]'
                    }`}
                    style={{ fontFamily: 'var(--font-nunito)' }}
                  >
                    {item.icon}
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <div className="px-3 pt-4 border-t border-[#E5E7EB]">
              <button 
                onClick={() => logout()}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-[#6B7280] hover:bg-[#F7F9FA] hover:text-[#1F2A37] transition-all" 
                style={{ fontFamily: 'var(--font-nunito)' }}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Logout
              </button>
            </div>
          </div>
        </aside>

        {/* Sidebar Overlay for Mobile */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-20 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 min-w-0 lg:ml-0">
          <div className="px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

