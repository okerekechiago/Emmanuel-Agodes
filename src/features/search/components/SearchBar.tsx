import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface SearchBarProps {
  initialValue?: string;
  placeholder?: string;
  onSearch?: (query: string) => void;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const SearchBar: React.FC<SearchBarProps> = ({
  initialValue = '',
  placeholder = 'Search videos, photos, creators, tags...',
  onSearch,
  className,
  size = 'md',
}) => {
  const [query, setQuery] = useState(initialValue);
  const navigate = useNavigate();
  const debounceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setQuery(initialValue);
  }, [initialValue]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);

    if (onSearch) {
      if (debounceTimerRef.current) {
        window.clearTimeout(debounceTimerRef.current);
      }
      debounceTimerRef.current = window.setTimeout(() => {
        onSearch(val);
      }, 300);
    }
  };

  const handleClear = () => {
    setQuery('');
    if (onSearch) onSearch('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (debounceTimerRef.current) {
      window.clearTimeout(debounceTimerRef.current);
    }
    if (onSearch) {
      onSearch(query);
    } else {
      navigate(`/explore?q=${encodeURIComponent(query)}`);
    }
  };

  const sizes = {
    sm: 'h-8 text-xs pl-8 pr-7',
    md: 'h-10 text-sm pl-10 pr-9',
    lg: 'h-12 text-base pl-12 pr-10',
  };

  const iconSizes = {
    sm: 'w-3.5 h-3.5 left-2.5',
    md: 'w-4 h-4 left-3.5',
    lg: 'w-5 h-5 left-4',
  };

  return (
    <form onSubmit={handleSubmit} className={cn('relative w-full max-w-xl', className)}>
      <Search
        className={cn(
          'absolute top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none transition-colors group-focus-within:text-indigo-400',
          iconSizes[size]
        )}
      />
      <input
        type="search"
        value={query}
        onChange={handleInputChange}
        placeholder={placeholder}
        className={cn(
          'w-full bg-slate-900/90 text-slate-100 placeholder:text-slate-500 rounded-full border border-slate-800 transition-all duration-200',
          'focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:bg-slate-900',
          sizes[size]
        )}
      />
      {query && (
        <button
          type="button"
          onClick={handleClear}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 p-0.5 rounded-full hover:bg-slate-800 transition-colors"
          aria-label="Clear search"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </form>
  );
};
