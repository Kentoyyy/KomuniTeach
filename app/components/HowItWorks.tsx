'use client';

import { motion } from 'framer-motion';

export default function HowItWorks() {
  const steps = [
    {
      step: '1',
      title: 'Browse & Discover',
      description: 'Explore local workshops and classes in your area. Filter by category, location, or date.',
      color: 'from-blue-400 to-cyan-500',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      )
    },
    {
      step: '2',
      title: 'Book Your Spot',
      description: 'Reserve your place in the class or workshop. Secure payment and instant confirmation.',
      color: 'from-purple-400 to-pink-500',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )
    },
    {
      step: '3',
      title: 'Learn & Grow',
      description: 'Attend your class, learn new skills, and connect with your local community.',
      color: 'from-[#2EC4B6] to-[#FF6B6B]',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      )
    },
  ];

  return (
    <section id="how-it-works" className="relative py-16 sm:py-20 md:py-24 lg:py-28 bg-gradient-to-b from-[#B2EBF2]/20 via-[#F7F9FA] to-[#FFE0E0]/20 overflow-hidden">
      <div className="absolute inset-0 opacity-30" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' xmlns='http://www.w3.org/2000/svg'%3E%3Cdefs%3E%3Cpattern id='grid3' width='100' height='100' patternUnits='userSpaceOnUse'%3E%3Cpath d='M 100 0 L 0 0 0 100' fill='none' stroke='%232EC4B6' stroke-width='0.5' stroke-dasharray='5,5' opacity='0.08'/%3E%3C/pattern%3E%3C/defs%3E%3Crect width='100%25' height='100%25' fill='url(%23grid3)' /%3E%3C/svg%3E")` }}></div>
      
      <div className="absolute top-20 right-10 w-96 h-96 bg-[#2EC4B6]/10 rounded-full mix-blend-multiply filter blur-3xl opacity-18 animate-blob -z-10"></div>
      <div className="absolute bottom-20 left-10 w-96 h-96 bg-[#FF6B6B]/8 rounded-full mix-blend-multiply filter blur-3xl opacity-15 animate-blob animation-delay-2000 -z-10"></div>
      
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
            How It Works
          </h2>
          <p 
            className="text-base text-[#6B7280] font-normal max-w-2xl mx-auto"
            style={{ fontFamily: 'var(--font-nunito)' }}
          >
            Get started in three simple steps
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((item, index) => (
            <motion.div
              key={index}
              className="relative bg-white rounded-xl border-2 border-[#E5E7EB] p-8 hover:border-[#2EC4B6] hover:shadow-xl transition-all duration-300 text-center group"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.15, duration: 0.5 }}
              whileHover={{ y: -8, scale: 1.02 }}
            >
              <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${item.color} opacity-5 rounded-full blur-2xl group-hover:opacity-10 transition-opacity`}></div>
              <div className="relative z-10">
                <div className={`w-20 h-20 bg-gradient-to-br ${item.color} rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg`}>
                  <div className="text-white">
                    {item.icon}
                  </div>
                </div>
                <div className={`w-8 h-8 bg-gradient-to-br ${item.color} rounded-full flex items-center justify-center mx-auto mb-4 text-white font-bold text-sm`}>
                  {item.step}
                </div>
                <h3 
                  className="text-xl font-semibold text-[#1F2A37] mb-3"
                  style={{ fontFamily: 'var(--font-outfit)' }}
                >
                  {item.title}
                </h3>
                <p 
                  className="text-sm text-[#6B7280] leading-relaxed"
                  style={{ fontFamily: 'var(--font-nunito)' }}
                >
                  {item.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
