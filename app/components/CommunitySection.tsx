'use client';

import { motion } from 'framer-motion';

interface CommunitySectionProps {
  onOpenRegistration?: (role?: 'learner' | 'instructor') => void;
}

export default function CommunitySection({ onOpenRegistration }: CommunitySectionProps) {
  const stats = [
    { label: 'Active Learners', value: '0' },
    { label: 'Instructors', value: '0' },
    { label: 'Classes Available', value: '0' },
    { label: 'Communities', value: '0' },
  ];

  const features = [
    {
      title: 'Connect & Network',
      description: 'Build meaningful connections with like-minded learners and passionate instructors in your area.',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
        </svg>
      ),
      color: 'from-blue-400 to-cyan-500'
    },
    {
      title: 'Share Knowledge',
      description: 'Share your expertise and learn from others. Create a supportive learning environment together.',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
        </svg>
      ),
      color: 'from-pink-400 to-rose-500'
    },
    {
      title: 'Local Events',
      description: 'Discover workshops, meetups, and events happening in your local community.',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
        </svg>
      ),
      color: 'from-purple-400 to-indigo-500'
    },
  ];

  return (
    <section id="community" className="relative py-16 sm:py-20 md:py-24 lg:py-28 bg-gradient-to-b from-[#B2EBF2]/20 via-[#F7F9FA] to-[#FFE0E0]/15 overflow-hidden">
      <div className="absolute inset-0 opacity-30" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' xmlns='http://www.w3.org/2000/svg'%3E%3Cdefs%3E%3Cpattern id='grid5' width='100' height='100' patternUnits='userSpaceOnUse'%3E%3Cpath d='M 100 0 L 0 0 0 100' fill='none' stroke='%232EC4B6' stroke-width='0.5' stroke-dasharray='5,5' opacity='0.08'/%3E%3C/pattern%3E%3C/defs%3E%3Crect width='100%25' height='100%25' fill='url(%23grid5)' /%3E%3C/svg%3E")` }}></div>
      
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
            Join Our Growing Community
          </h2>
          <p 
            className="text-base text-[#6B7280] font-normal max-w-2xl mx-auto"
            style={{ fontFamily: 'var(--font-nunito)' }}
          >
            Connect with learners and instructors sharing knowledge, skills, and passion in your local community
          </p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              className="text-center bg-white rounded-xl border-2 border-[#E5E7EB] p-6 hover:border-[#2EC4B6] hover:shadow-lg transition-all"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              whileHover={{ y: -5, scale: 1.02 }}
            >
              <div 
                className="text-3xl sm:text-4xl md:text-5xl font-bold bg-gradient-to-r from-[#2EC4B6] to-[#FF6B6B] bg-clip-text text-transparent mb-2"
                style={{ fontFamily: 'var(--font-outfit)' }}
              >
                {stat.value}
              </div>
              <p 
                className="text-sm text-[#6B7280] font-normal"
                style={{ fontFamily: 'var(--font-nunito)' }}
              >
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              className="relative bg-white rounded-xl border-2 border-[#E5E7EB] p-6 hover:border-[#2EC4B6] hover:shadow-xl transition-all duration-300 cursor-pointer group"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              whileHover={{ y: -8, scale: 1.02 }}
            >
              <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${feature.color} opacity-5 rounded-full blur-2xl group-hover:opacity-10 transition-opacity`}></div>
              <div className="relative z-10">
                <div className={`w-14 h-14 bg-gradient-to-br ${feature.color} rounded-xl flex items-center justify-center text-white mb-4 shadow-lg`}>
                  {feature.icon}
                </div>
                <h3 
                  className="text-lg font-semibold text-[#1F2A37] mb-2"
                  style={{ fontFamily: 'var(--font-outfit)' }}
                >
                  {feature.title}
                </h3>
                <p 
                  className="text-sm text-[#6B7280] font-normal leading-relaxed"
                  style={{ fontFamily: 'var(--font-nunito)' }}
                >
                  {feature.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div 
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3, duration: 0.6 }}
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onOpenRegistration?.('learner')}
            className="bg-[#2EC4B6] text-white px-8 py-3 rounded-lg hover:bg-[#26A69A] hover:-translate-y-0.5 hover:shadow-xl transition-all duration-300 text-sm font-medium inline-flex items-center gap-2 shadow-md"
            style={{ 
              fontFamily: 'var(--font-nunito)',
              boxShadow: '0 4px 14px 0 rgba(46, 196, 182, 0.3), 0 2px 4px 0 rgba(46, 196, 182, 0.2)'
            }}
          >
            Join Community
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
}
