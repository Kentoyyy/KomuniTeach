'use client';

import { useMemo } from 'react';

interface AvatarProps {
  name?: string | null;
  email?: string | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  src?: string;
  className?: string;
}

const sizeClasses = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-16 h-16 text-lg',
};

const colors = [
  'bg-gradient-to-br from-[#2EC4B6] to-[#26A69A]',
  'bg-gradient-to-br from-[#FF6B6B] to-[#FF8E8E]',
  'bg-gradient-to-br from-[#4ECDC4] to-[#44A08D]',
  'bg-gradient-to-br from-[#A8E6CF] to-[#88D8A3]',
  'bg-gradient-to-br from-[#FFD93D] to-[#FFB347]',
  'bg-gradient-to-br from-[#95E1D3] to-[#6BCFB8]',
  'bg-gradient-to-br from-[#F38181] to-[#F05454]',
  'bg-gradient-to-br from-[#AA96DA] to-[#8B7FB8]',
];

export default function Avatar({ name, email, size = 'md', src, className = '' }: AvatarProps) {
  const initials = useMemo(() => {
    if (name) {
      const parts = name.trim().split(' ');
      if (parts.length >= 2) {
        return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
      }
      return name[0]?.toUpperCase() || '?';
    }
    if (email) {
      return email[0]?.toUpperCase() || '?';
    }
    return '?';
  }, [name, email]);

  const colorClass = useMemo(() => {
    const str = email || name || 'KomuniTeach';
    const hash = str.split('').reduce((acc, char) => {
      return char.charCodeAt(0) + ((acc << 5) - acc);
    }, 0);
    return colors[Math.abs(hash) % colors.length];
  }, [email, name]);

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`${sizeClasses[size]} rounded-full object-cover ${className}`}
        onError={(e) => {
          // Fallback to initials if image fails to load
          e.currentTarget.style.display = 'none';
          e.currentTarget.nextElementSibling?.classList.remove('hidden');
        }}
      />
    );
  }

  return (
    <div
      className={`${sizeClasses[size]} ${colorClass} rounded-full flex items-center justify-center text-white font-semibold ${className}`}
      title={name || email || 'User'}
    >
      {initials}
    </div>
  );
}

