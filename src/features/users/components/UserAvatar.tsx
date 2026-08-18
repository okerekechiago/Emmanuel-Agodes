import React, { useState } from 'react';
import { BadgeCheck } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface UserAvatarProps {
  src?: string;
  alt?: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  isVerified?: boolean;
  className?: string;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  src,
  alt,
  name = 'User',
  size = 'md',
  isVerified = false,
  className,
}) => {
  const [imgError, setImgError] = useState(false);

  const sizes = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-base font-semibold',
    xl: 'w-20 h-20 text-xl font-bold',
    '2xl': 'w-28 h-28 text-3xl font-extrabold',
  };

  const badgeSizes = {
    xs: 'w-3 h-3 -bottom-0.5 -right-0.5',
    sm: 'w-3.5 h-3.5 -bottom-0.5 -right-0.5',
    md: 'w-4 h-4 -bottom-1 -right-1',
    lg: 'w-5 h-5 bottom-0 right-0',
    xl: 'w-6 h-6 bottom-1 right-1',
    '2xl': 'w-8 h-8 bottom-1 right-1',
  };

  const initial = name ? name.charAt(0).toUpperCase() : 'U';

  return (
    <div className="relative inline-block shrink-0">
      <div
        className={cn(
          'rounded-full overflow-hidden flex items-center justify-center bg-gradient-to-tr from-indigo-900 to-slate-800 text-indigo-200 border border-white/10 select-none shadow-md',
          sizes[size],
          className
        )}
      >
        {src && !imgError ? (
          <img
            src={src}
            alt={alt || name}
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
            loading="lazy"
          />
        ) : (
          <span>{initial}</span>
        )}
      </div>

      {isVerified && (
        <span
          className={cn(
            'absolute text-indigo-400 fill-indigo-400 drop-shadow-md',
            badgeSizes[size]
          )}
          title="Verified Creator"
        >
          <BadgeCheck className="w-full h-full fill-indigo-500 text-slate-950" />
        </span>
      )}
    </div>
  );
};
