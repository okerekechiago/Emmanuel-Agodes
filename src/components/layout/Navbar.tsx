import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Sparkles,
  Compass,
  Home,
  UploadCloud,
  Sun,
  Moon,
  LogOut,
  User,
  ChevronDown,
  Video,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import { useToastStore } from '@/store/toastStore';
import { UserAvatar } from '@/features/users/components/UserAvatar';
import { NotificationDropdown } from '@/features/notifications/components/NotificationDropdown';
import { SearchBar } from '@/features/search/components/SearchBar';
import { Button } from '@/components/common/Button';
import { USE_MOCK_API } from '@/services/api/client';
import { cn } from '@/utils/cn';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, isCreator, logout } = useAuthStore();
  const { theme, toggleTheme } = useUIStore();
  const { success } = useToastStore();
  const navigate = useNavigate();
  const location = useLocation();

  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    };
    if (showUserMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showUserMenu]);

  const handleLogout = async () => {
    setShowUserMenu(false);
    await logout();
    success('You have been signed out.');
    navigate('/');
  };

  const navLinks = [
    { label: 'Feed', path: '/', icon: <Home className="w-4 h-4" /> },
    { label: 'Explore', path: '/explore', icon: <Compass className="w-4 h-4" /> },
  ];

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-slate-800/80">
      {/* Mock Azure Services Notice Banner */}
      {USE_MOCK_API && (
        <div className="bg-gradient-to-r from-indigo-950 via-purple-950 to-slate-950 border-b border-indigo-500/20 px-4 py-1 text-center text-[11px] text-indigo-200 flex items-center justify-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>
            <strong>AGODES Azure Sandbox:</strong> Emulating Azure Static Web Apps + Azure Functions + Cosmos DB NoSQL.
          </span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Brand Logo */}
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30 group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5 fill-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-black tracking-tight text-slate-100 font-display">
                AGODES<span className="text-indigo-400">.</span>
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={cn(
                    'flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all',
                    isActive
                      ? 'bg-slate-800 text-indigo-400 font-bold'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                  )}
                >
                  {link.icon}
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Center: Search Bar */}
        <div className="hidden sm:flex flex-1 max-w-md mx-4">
          <SearchBar size="md" placeholder="Search titles, producers, publishers, genres..." />
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Creator-Only Upload Studio Button */}
          {isAuthenticated && isCreator && (
            <Link to="/upload" className="hidden sm:block">
              <Button
                variant="gradient"
                size="sm"
                leftIcon={<UploadCloud className="w-4 h-4" />}
              >
                Upload Studio
              </Button>
            </Link>
          )}

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-indigo-400" />}
          </button>

          {/* Notifications Dropdown */}
          {isAuthenticated && <NotificationDropdown />}

          {/* User Profile & Role Info */}
          {isAuthenticated && user ? (
            <div ref={userMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 p-1 rounded-xl hover:bg-slate-800/80 transition-colors cursor-pointer"
                aria-label="User Menu"
              >
                <UserAvatar
                  src={user.avatarUrl}
                  name={user.displayName}
                  size="sm"
                  isVerified={user.isVerified}
                />
                <div className="hidden lg:flex flex-col text-left text-xs leading-none">
                  <span className="font-bold text-slate-200 truncate max-w-[100px]">{user.displayName}</span>
                  <span className={cn(
                    'text-[10px] font-bold uppercase mt-0.5 tracking-wider',
                    user.role === 'creator' ? 'text-purple-400' : 'text-emerald-400'
                  )}>
                    {user.role}
                  </span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
              </button>

              {/* User Dropdown */}
              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-60 glass-dropdown rounded-2xl p-2 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-3 py-2 border-b border-slate-800">
                    <p className="text-xs font-bold text-slate-100 truncate">{user.displayName}</p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className={cn(
                        'text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border',
                        user.role === 'creator'
                          ? 'bg-purple-500/10 text-purple-400 border-purple-500/30'
                          : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                      )}>
                        {user.role === 'creator' ? 'Verified Creator' : 'Consumer Account'}
                      </span>
                    </div>
                  </div>

                  <div className="py-1 space-y-0.5">
                    <Link
                      to={`/profile/${user.username}`}
                      onClick={() => setShowUserMenu(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
                    >
                      <User className="w-4 h-4 text-indigo-400" />
                      <span>My Profile</span>
                    </Link>

                    {isCreator && (
                      <Link
                        to="/upload"
                        onClick={() => setShowUserMenu(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
                      >
                        <Video className="w-4 h-4 text-purple-400" />
                        <span>Upload Studio</span>
                      </Link>
                    )}
                  </div>

                  <div className="pt-1 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-rose-400 hover:bg-rose-950/40 transition-colors text-left cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login">
                <Button variant="ghost" size="sm">
                  Sign In
                </Button>
              </Link>
              <Link to="/register" className="hidden sm:block">
                <Button variant="primary" size="sm">
                  Join Free
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
