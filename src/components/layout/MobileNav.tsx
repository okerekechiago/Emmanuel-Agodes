import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Compass, PlusSquare, Bell, User } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useNotifications } from '@/features/notifications/hooks/useNotifications';
import { cn } from '@/utils/cn';

export const MobileNav: React.FC = () => {
  const location = useLocation();
  const { user, isAuthenticated } = useAuthStore();
  const { unreadCount } = useNotifications();

  const links = [
    { label: 'Home', path: '/', icon: <Home className="w-5 h-5" /> },
    { label: 'Explore', path: '/explore', icon: <Compass className="w-5 h-5" /> },
    {
      label: 'Upload',
      path: '/upload',
      icon: (
        <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center text-white shadow-lg shadow-indigo-500/30 -mt-5">
          <PlusSquare className="w-5 h-5" />
        </div>
      ),
      isCta: true,
    },
    {
      label: 'Activity',
      path: isAuthenticated ? `/profile/${user?.username}` : '/login',
      icon: (
        <div className="relative">
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-indigo-500" />
          )}
        </div>
      ),
    },
    {
      label: 'Profile',
      path: isAuthenticated ? `/profile/${user?.username}` : '/login',
      icon: <User className="w-5 h-5" />,
    },
  ];

  return (
    <div className="sm:hidden fixed bottom-0 inset-x-0 z-40 glass-panel border-t border-slate-800/80 px-2 py-2">
      <div className="flex items-center justify-around">
        {links.map((item, idx) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={idx}
              to={item.path}
              className={cn(
                'flex flex-col items-center justify-center p-1 text-[10px] font-medium transition-colors',
                isActive ? 'text-indigo-400 font-bold' : 'text-slate-400 hover:text-slate-200'
              )}
            >
              {item.icon}
              {!item.isCta && <span className="mt-1">{item.label}</span>}
            </Link>
          );
        })}
      </div>
    </div>
  );
};
