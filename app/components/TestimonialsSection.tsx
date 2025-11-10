'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

export default function TestimonialsSection() {
  const [testimonialSlide, setTestimonialSlide] = useState(0);

  const testimonials = [
    {
      name: 'Sarah Martinez',
      role: 'Learner',
      quote: "I've learned so much through KomuniTeach! The cooking classes have been amazing, and I've met wonderful people in my community.",
      initials: 'SM',
      bgColor: 'bg-[#2EC4B6]',
    },
    {
      name: 'John Doe',
      role: 'Instructor',
      quote: "Teaching on KomuniTeach has been a rewarding experience. I love sharing my passion for music with eager learners!",
      initials: 'JD',
      bgColor: 'bg-[#FF6B6B]',
    },
    {
      name: 'Emily Wang',
      role: 'Learner',
      quote: "The art classes have helped me discover a new hobby. The instructors are patient and the community is so supportive!",
      initials: 'EW',
      bgColor: 'bg-[#2EC4B6]',
    },
  ];

  useEffect(() => {
    const testimonialInterval = setInterval(() => {
      setTestimonialSlide((prev) => (prev + 1) % 3);
    }, 4000);

    return () => clearInterval(testimonialInterval);
  }, []);

  return (
    <section id="testimonials" className="relative py-16 sm:py-20 md:py-24 lg:py-28 bg-gradient-to-b from-[#F7F9FA] to-[#B2EBF2]/20 overflow-hidden">
      <div className="absolute inset-0 opacity-30" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' xmlns='http://www.w3.org/2000/svg'%3E%3Cdefs%3E%3Cpattern id='grid4' width='100' height='100' patternUnits='userSpaceOnUse'%3E%3Cpath d='M 100 0 L 0 0 0 100' fill='none' stroke='%232EC4B6' stroke-width='0.5' stroke-dasharray='5,5' opacity='0.08'/%3E%3C/pattern%3E%3C/defs%3E%3Crect width='100%25' height='100%25' fill='url(%23grid4)' /%3E%3C/svg%3E")` }}></div>
      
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
            What Our Community Says
          </h2>
          <p 
            className="text-base text-[#6B7280] font-normal max-w-2xl mx-auto"
            style={{ fontFamily: 'var(--font-nunito)' }}
          >
            Hear from learners and instructors
          </p>
        </motion.div>

        <div className="relative max-w-5xl mx-auto">
          <div className="overflow-hidden rounded-2xl">
            <div 
              className="flex transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(-${testimonialSlide * 100}%)` }}
            >
              {testimonials.map((testimonial, index) => (
                <div key={index} className="min-w-full px-4">
                  <motion.div 
                    className="bg-white rounded-xl border-2 border-[#E5E7EB] p-8 shadow-lg hover:shadow-xl transition-all"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: testimonialSlide === index ? 1 : 0.7, scale: testimonialSlide === index ? 1 : 0.95 }}
                    transition={{ duration: 0.5 }}
                  >
                    <div className="flex items-center mb-6">
                      <div className={`w-16 h-16 bg-gradient-to-br ${testimonial.bgColor === 'bg-[#2EC4B6]' ? 'from-[#2EC4B6] to-[#26A69A]' : 'from-[#FF6B6B] to-[#FF8E8E]'} rounded-xl flex items-center justify-center mr-4 flex-shrink-0 shadow-lg`}>
                        <span 
                          className="text-white text-lg font-bold"
                          style={{ fontFamily: 'var(--font-nunito)' }}
                        >
                          {testimonial.initials}
                        </span>
                      </div>
                      <div>
                        <h4 
                          className="font-semibold text-[#1F2A37] text-lg"
                          style={{ fontFamily: 'var(--font-outfit)' }}
                        >
                          {testimonial.name}
                        </h4>
                        <p 
                          className="text-sm text-[#6B7280] font-normal"
                          style={{ fontFamily: 'var(--font-nunito)' }}
                        >
                          {testimonial.role}
                        </p>
                      </div>
                    </div>
                    <p 
                      className="text-base text-[#6B7280] leading-relaxed font-normal"
                      style={{ fontFamily: 'var(--font-nunito)' }}
                    >
                      "{testimonial.quote}"
                    </p>
                  </motion.div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex justify-center gap-2 mt-8">
            {testimonials.map((_, index) => (
              <button
                key={index}
                onClick={() => setTestimonialSlide(index)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  index === testimonialSlide
                    ? 'bg-[#2EC4B6] w-10'
                    : 'bg-[#D1D5DB] w-2 hover:bg-[#9CA3AF]'
                }`}
                aria-label={`Go to testimonial ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
