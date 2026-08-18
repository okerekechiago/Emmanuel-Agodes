import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Shield, Cpu, Cloud, Globe } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-800/80 bg-slate-950/80 text-slate-400 text-xs mt-20 pb-20 sm:pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-left">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Col 1: Brand */}
          <div className="space-y-3 md:col-span-1">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center text-white">
                <Sparkles className="w-4 h-4 fill-white" />
              </div>
              <span className="text-base font-black text-slate-100 font-display">AGODES</span>
            </Link>
            <p className="text-slate-400 text-xs leading-relaxed">
              Cloud-native video-sharing platform engineered with strict Creator & Consumer role separation for Microsoft Azure.
            </p>
          </div>

          {/* Col 2: Navigation */}
          <div className="space-y-2">
            <h4 className="font-semibold text-slate-200 uppercase tracking-wider text-[11px]">Explore AGODES</h4>
            <ul className="space-y-1.5">
              <li>
                <Link to="/" className="hover:text-indigo-400 transition-colors">
                  Latest Releases
                </Link>
              </li>
              <li>
                <Link to="/explore" className="hover:text-indigo-400 transition-colors">
                  Browse Catalog & Genres
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-indigo-400 transition-colors">
                  Role Authentication
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Architecture */}
          <div className="space-y-2">
            <h4 className="font-semibold text-slate-200 uppercase tracking-wider text-[11px]">System Architecture</h4>
            <ul className="space-y-1.5 text-slate-400">
              <li className="flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-indigo-400" />
                <span>React 19 + TypeScript SPA</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Cloud className="w-3.5 h-3.5 text-purple-400" />
                <span>Azure Static Web Apps</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-emerald-400" />
                <span>Azure Functions REST API</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-amber-400" />
                <span>Cosmos DB + Blob Storage</span>
              </li>
            </ul>
          </div>

          {/* Col 4: Coursework Info */}
          <div className="space-y-2">
            <h4 className="font-semibold text-slate-200 uppercase tracking-wider text-[11px]">Coursework Solution</h4>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Designed as an Advanced Scalable Software Solution with decoupled stateless services, database partitioning, and serverless compute.
            </p>
            <div className="flex items-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-800 text-[10px] text-indigo-300 font-mono border border-indigo-500/20">
                Azure Ready Architecture
              </span>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-800/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-slate-500 text-[11px]">
          <p>© {new Date().getFullYear()} AGODES Video Platform. Scalable Advanced Software Solution.</p>
          <p>Azure Functions & Cosmos DB Compatible</p>
        </div>
      </div>
    </footer>
  );
};
