import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Home } from 'lucide-react';
import { Button } from '@/components/common/Button';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-8 space-y-5">
      <div className="w-20 h-20 rounded-3xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center shadow-xl shadow-indigo-500/10">
        <Compass className="w-10 h-10 animate-spin" style={{ animationDuration: '10s' }} />
      </div>

      <div className="space-y-2 max-w-md">
        <h1 className="text-4xl sm:text-6xl font-black text-slate-100 font-display">404</h1>
        <h2 className="text-xl font-bold text-slate-200">Lost in the AGODES Universe?</h2>
        <p className="text-xs sm:text-sm text-slate-400">
          The page or video you are searching for does not exist or has moved to another location.
        </p>
      </div>

      <div className="flex items-center gap-3 pt-2">
        <Link to="/">
          <Button variant="primary" size="md" leftIcon={<Home className="w-4 h-4" />}>
            Return to Feed
          </Button>
        </Link>
        <Link to="/explore">
          <Button variant="outline" size="md">
            Explore Content
          </Button>
        </Link>
      </div>
    </div>
  );
};
