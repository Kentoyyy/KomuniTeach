'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import CategoryModal from './CategoryModal';

export default function CategoriesSection() {
  const [selectedCategory, setSelectedCategory] = useState<{
    name: string;
    description: string;
    icon: React.ReactNode;
    color: string;
  } | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const categories = [
    { 
      name: 'Arts & Creativity', 
      description: 'Unleash your creative potential with hands-on art classes',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
        </svg>
      ),
      color: 'from-pink-400 to-rose-500',
    },
    { 
      name: 'Cooking', 
      description: 'Master culinary skills with local chefs and food experts',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
        </svg>
      ),
      color: 'from-orange-400 to-red-500',
    },
    { 
      name: 'Music', 
      description: 'Learn instruments and music theory from talented musicians',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
        </svg>
      ),
      color: 'from-purple-400 to-indigo-500',
    },
    { 
      name: 'Tech', 
      description: 'Stay ahead with programming, design, and digital skills',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      ),
      color: 'from-blue-400 to-cyan-500',
    },
  ];

  return (
    <section id="categories" className="relative py-16 sm:py-20 md:py-24 lg:py-28 bg-gradient-to-b from-[#B2EBF2]/30 via-[#F7F9FA] to-[#FFE0E0]/20 overflow-hidden">
      <div className="absolute inset-0 opacity-30" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' xmlns='http://www.w3.org/2000/svg'%3E%3Cdefs%3E%3Cpattern id='grid2' width='100' height='100' patternUnits='userSpaceOnUse'%3E%3Cpath d='M 100 0 L 0 0 0 100' fill='none' stroke='%232EC4B6' stroke-width='0.5' stroke-dasharray='5,5' opacity='0.08'/%3E%3C/pattern%3E%3C/defs%3E%3Crect width='100%25' height='100%25' fill='url(%23grid2)' /%3E%3C/svg%3E")` }}></div>
      
      <div className="absolute top-20 right-10 w-96 h-96 bg-[#2EC4B6]/12 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob -z-10"></div>
      <div className="absolute bottom-20 left-10 w-96 h-96 bg-[#FF6B6B]/10 rounded-full mix-blend-multiply filter blur-3xl opacity-18 animate-blob animation-delay-2000 -z-10"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div 
          className="text-center mb-12 md:mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 
            className="text-3xl sm:text-4xl md:text-5xl font-bold text-[#1F2A37] mb-4 tracking-tight"
            style={{ fontFamily: 'var(--font-outfit)', fontWeight: 700 }}
          >
            Explore Categories
          </h2>
          <p 
            className="text-base text-[#6B7280] font-normal max-w-2xl mx-auto"
            style={{ fontFamily: 'var(--font-nunito)' }}
          >
            Discover skills and workshops in various categories
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((category, index) => (
            <motion.button
              key={index}
              onClick={() => {
                setSelectedCategory(category);
                setIsModalOpen(true);
              }}
              className="group relative bg-white rounded-xl border-2 border-[#E5E7EB] p-6 hover:border-[#2EC4B6] hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden text-left w-full"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              whileHover={{ y: -8, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${category.color} opacity-5 rounded-full blur-2xl group-hover:opacity-10 transition-opacity`}></div>
              <div className="relative z-10">
                <div className={`w-14 h-14 bg-gradient-to-br ${category.color} rounded-xl flex items-center justify-center text-white mb-4 shadow-lg`}>
                  {category.icon}
                </div>
                <h3 
                  className="text-lg font-semibold text-[#1F2A37] mb-2"
                  style={{ fontFamily: 'var(--font-outfit)' }}
                >
                  {category.name}
                </h3>
                <p 
                  className="text-sm text-[#6B7280] mb-4 leading-relaxed"
                  style={{ fontFamily: 'var(--font-nunito)' }}
                >
                  {category.description}
                </p>
                <div className="flex items-center gap-2 text-[#2EC4B6] text-sm font-medium group-hover:gap-3 transition-all">
                  <span style={{ fontFamily: 'var(--font-nunito)' }}>Explore</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Category Modal */}
      <CategoryModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedCategory(null);
        }}
        category={selectedCategory}
      />
    </section>
  );
}
