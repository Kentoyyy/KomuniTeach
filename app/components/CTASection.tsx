'use client';

import { motion } from 'framer-motion';

interface CTASectionProps {
  onOpenRegistration?: (role?: 'learner' | 'instructor') => void;
}

export default function CTASection({ onOpenRegistration }: CTASectionProps) {
  return (
    <section className="py-16 sm:py-20 md:py-24 lg:py-28 bg-gradient-to-r from-[#2EC4B6] via-[#26A69A] to-[#FF6B6B] text-white relative overflow-hidden">
      <div className="absolute inset-0 opacity-30" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' xmlns='http://www.w3.org/2000/svg'%3E%3Cdefs%3E%3Cpattern id='grid6' width='100' height='100' patternUnits='userSpaceOnUse'%3E%3Cpath d='M 100 0 L 0 0 0 100' fill='none' stroke='%23ffffff' stroke-width='0.5' stroke-dasharray='5,5' opacity='0.1'/%3E%3C/pattern%3E%3C/defs%3E%3Crect width='100%25' height='100%25' fill='url(%23grid6)' /%3E%3C/svg%3E")` }}></div>
      
      <div className="absolute top-10 left-10 w-96 h-96 bg-white/10 rounded-full mix-blend-screen filter blur-3xl opacity-40 animate-blob -z-10"></div>
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-white/8 rounded-full mix-blend-screen filter blur-3xl opacity-35 animate-blob animation-delay-2000 -z-10"></div>
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 
            className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-6 tracking-tight"
            style={{ fontFamily: 'var(--font-outfit)', fontWeight: 700 }}
          >
            Ready to Share Your Skills?
          </h2>
          <p 
            className="text-base sm:text-lg mb-10 opacity-95 max-w-2xl mx-auto leading-relaxed"
            style={{ fontFamily: 'var(--font-nunito)' }}
          >
            Join KomuniTeach and connect with learners today. Start teaching or learning something new in your local community!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onOpenRegistration?.('learner')}
              className="bg-white text-[#2EC4B6] px-8 py-4 rounded-lg font-medium hover:bg-gray-50 hover:-translate-y-1 hover:shadow-2xl transition-all duration-300 inline-flex items-center justify-center gap-2 shadow-lg"
              style={{ fontFamily: 'var(--font-nunito)' }}
            >
              Get Started
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onOpenRegistration?.('instructor')}
              className="bg-transparent border-2 border-white text-white px-8 py-4 rounded-lg font-medium hover:bg-white/10 hover:-translate-y-1 hover:shadow-xl transition-all duration-300"
              style={{ fontFamily: 'var(--font-nunito)' }}
            >
              Join as Instructor
            </motion.button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
