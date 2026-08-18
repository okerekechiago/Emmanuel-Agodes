import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, TrendingUp, Star, Clock, Compass, Video } from 'lucide-react';
import { useMedia } from '@/features/media/hooks/useMedia';
import { useAuthStore } from '@/store/authStore';
import { MediaGrid } from '@/components/media/MediaGrid';
import { Pagination } from '@/components/common/Pagination';
import { Button } from '@/components/common/Button';
import { GENRES, AGE_RATINGS } from '@/schemas';
import { cn } from '@/utils/cn';

type HomeTab = 'latest' | 'popular' | 'rating';

export const HomePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<HomeTab>('latest');
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [selectedAgeRating, setSelectedAgeRating] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const { isAuthenticated, user, isCreator } = useAuthStore();

  const queryParams = {
    page: currentPage,
    limit: 9,
    genre: selectedGenre || undefined,
    ageRating: selectedAgeRating || undefined,
    sortBy: activeTab,
  };

  const { mediaItems, pagination, isLoading, deleteMedia } = useMedia(queryParams);

  const tabs: { id: HomeTab; label: string; icon: React.ReactNode }[] = [
    { id: 'latest', label: 'Latest Releases', icon: <Clock className="w-4 h-4" /> },
    { id: 'popular', label: 'Trending', icon: <TrendingUp className="w-4 h-4" /> },
    { id: 'rating', label: 'Top Rated', icon: <Star className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-8 text-left">
      {/* Hero Welcome Banner for Guests */}
      {!isAuthenticated && (
        <div className="relative rounded-3xl overflow-hidden glass-panel border border-slate-800 p-8 sm:p-12">
          <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Cloud-Native Video Platform</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black text-slate-100 font-display tracking-tight leading-tight">
              Stream, Rate & Discover <span className="gradient-text">World-Class Cinema</span>.
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Explore 4K visual storytelling from verified creators. Register as a Consumer to submit 1-5 star ratings, post reviews, and follow producers.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <Link to="/register">
                <Button variant="gradient" size="lg">
                  Join as Consumer
                </Button>
              </Link>
              <Link to="/explore">
                <Button variant="secondary" size="lg" leftIcon={<Compass className="w-4 h-4" />}>
                  Explore Catalog
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Logged in Welcome Bar */}
      {isAuthenticated && user && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800/80">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100 font-display">
              Welcome back, <span className="text-indigo-400">{user.displayName}</span> 👋
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Role: <strong className="capitalize text-slate-200">{user.role}</strong> • Stream latest releases and share your ratings.
            </p>
          </div>
          {isCreator && (
            <Link to="/upload" className="shrink-0">
              <Button variant="gradient" size="md" leftIcon={<Video className="w-4 h-4" />}>
                Upload Studio
              </Button>
            </Link>
          )}
        </div>
      )}

      {/* Tabs and Filters */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-3">
          {/* Main Sort Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setCurrentPage(1);
                  }}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-all cursor-pointer select-none',
                    isActive
                      ? 'bg-slate-800 text-indigo-400 border border-slate-700 font-bold'
                      : 'text-slate-400 hover:text-slate-200'
                  )}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Age Rating Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
            <span className="text-slate-500 font-semibold uppercase text-[10px] mr-1">Age:</span>
            <button
              type="button"
              onClick={() => {
                setSelectedAgeRating(null);
                setCurrentPage(1);
              }}
              className={cn(
                'px-2.5 py-1 rounded-lg text-xs font-mono transition-colors cursor-pointer',
                selectedAgeRating === null
                  ? 'bg-indigo-600 text-white font-bold'
                  : 'bg-slate-900 text-slate-400 hover:text-white'
              )}
            >
              All
            </button>
            {AGE_RATINGS.map((rating) => (
              <button
                key={rating}
                type="button"
                onClick={() => {
                  setSelectedAgeRating(rating === selectedAgeRating ? null : rating);
                  setCurrentPage(1);
                }}
                className={cn(
                  'px-2.5 py-1 rounded-lg text-xs font-mono transition-colors cursor-pointer',
                  selectedAgeRating === rating
                    ? 'bg-indigo-600 text-white font-bold'
                    : 'bg-slate-900 text-slate-400 hover:text-white'
                )}
              >
                {rating}
              </button>
            ))}
          </div>
        </div>

        {/* Genre Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none no-scrollbar select-none">
          <button
            type="button"
            onClick={() => {
              setSelectedGenre(null);
              setCurrentPage(1);
            }}
            className={cn(
              'px-4 py-2 rounded-xl text-xs font-semibold shrink-0 transition-all cursor-pointer border',
              selectedGenre === null
                ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/25 font-bold'
                : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white'
            )}
          >
            All Genres
          </button>
          {GENRES.map((genre) => (
            <button
              key={genre}
              type="button"
              onClick={() => {
                setSelectedGenre(genre === selectedGenre ? null : genre);
                setCurrentPage(1);
              }}
              className={cn(
                'px-4 py-2 rounded-xl text-xs font-semibold shrink-0 transition-all cursor-pointer border',
                selectedGenre === genre
                  ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/25 font-bold'
                : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white'
              )}
            >
              {genre}
            </button>
          ))}
        </div>
      </div>

      {/* Main Video Grid */}
      <MediaGrid
        media={mediaItems}
        isLoading={isLoading}
        emptyTitle="No videos found"
        emptyDescription="We could not find any productions matching your filter. Try selecting 'All Genres'."
        emptyActionLabel="Clear Filters"
        onEmptyAction={() => {
          setSelectedGenre(null);
          setSelectedAgeRating(null);
          setActiveTab('latest');
        }}
        onDeleteMedia={deleteMedia}
      />

      {/* Pagination */}
      {pagination && (
        <Pagination
          meta={pagination}
          onPageChange={(page) => {
            setCurrentPage(page);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}
    </div>
  );
};
