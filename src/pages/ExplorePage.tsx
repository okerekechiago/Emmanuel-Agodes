import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Compass, Sparkles, Users, Filter } from 'lucide-react';
import { userService } from '@/services/api/userService';
import { useMedia } from '@/features/media/hooks/useMedia';
import { SearchBar } from '@/features/search/components/SearchBar';
import { MediaGrid } from '@/components/media/MediaGrid';
import { UserCard } from '@/features/users/components/UserCard';
import { Pagination } from '@/components/common/Pagination';
import { Badge } from '@/components/common/Badge';
import { GENRES } from '@/schemas';
import { cn } from '@/utils/cn';

export const ExplorePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedGenre, setSelectedGenre] = useState<string | null>(searchParams.get('genre'));
  const [selectedAgeRating, setSelectedAgeRating] = useState<string | null>(searchParams.get('ageRating'));
  const [currentPage, setCurrentPage] = useState(1);

  // Top Creators Query
  const topCreatorsQuery = useQuery({
    queryKey: ['top-creators'],
    queryFn: () => userService.getTopCreators(4),
  });

  // Videos Query
  const {
    mediaItems,
    pagination,
    isLoading,
    deleteMedia,
  } = useMedia({
    search: searchQuery,
    genre: selectedGenre || undefined,
    ageRating: selectedAgeRating || undefined,
    page: currentPage,
    limit: 12,
  });

  const handleSearch = (q: string) => {
    setSearchQuery(q);
    setCurrentPage(1);
    const newParams = new URLSearchParams(searchParams);
    if (q) newParams.set('q', q);
    else newParams.delete('q');
    setSearchParams(newParams);
  };

  const handleGenreClick = (genre: string) => {
    const next = selectedGenre === genre ? null : genre;
    setSelectedGenre(next);
    setCurrentPage(1);
    const newParams = new URLSearchParams(searchParams);
    if (next) newParams.set('genre', next);
    else newParams.delete('genre');
    setSearchParams(newParams);
  };

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedGenre(null);
    setSelectedAgeRating(null);
    setSearchParams({});
    setCurrentPage(1);
  };

  const isFiltered = !!searchQuery || !!selectedGenre || !!selectedAgeRating;

  return (
    <div className="space-y-10 text-left">
      {/* Header & Search */}
      <div className="space-y-4 max-w-3xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-xs font-bold">
          <Compass className="w-3.5 h-3.5" />
          <span>AGODES Catalog</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-100 font-display">
          Explore Cinema & Studios
        </h1>
        <p className="text-sm text-slate-400">
          Search across producers, publishers, age ratings, and 4K film productions.
        </p>

        <div className="pt-2">
          <SearchBar
            initialValue={searchQuery}
            onSearch={handleSearch}
            placeholder="Search by title, producer, publisher, genre, tag..."
            size="lg"
          />
        </div>
      </div>

      {/* Active Filters */}
      {isFiltered && (
        <div className="flex items-center gap-2 flex-wrap p-3 rounded-2xl bg-indigo-950/30 border border-indigo-500/20 text-xs">
          <span className="text-slate-400 font-semibold flex items-center gap-1">
            <Filter className="w-3.5 h-3.5 text-indigo-400" />
            Active Filters:
          </span>
          {searchQuery && (
            <Badge variant="primary">
              Query: "{searchQuery}"
            </Badge>
          )}
          {selectedGenre && (
            <Badge variant="primary">
              Genre: {selectedGenre}
            </Badge>
          )}
          {selectedAgeRating && (
            <Badge variant="primary">
              Age Rating: {selectedAgeRating}
            </Badge>
          )}
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold underline ml-auto cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>
      )}

      {/* Browse by Genre Cards */}
      {!isFiltered && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-200">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span>Browse by Genre</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {GENRES.map((genre) => (
              <button
                key={genre}
                type="button"
                onClick={() => handleGenreClick(genre)}
                className={cn(
                  'p-4 rounded-2xl glass-card flex flex-col items-center text-center transition-all cursor-pointer group',
                  selectedGenre === genre
                    ? 'border-indigo-500 bg-indigo-950/40 ring-2 ring-indigo-500/20'
                    : 'hover:border-indigo-500/40'
                )}
              >
                <span className="text-xs font-bold text-slate-100 group-hover:text-indigo-400 transition-colors">
                  {genre}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Top Creators / Studios Leaderboard */}
      {!isFiltered && topCreatorsQuery.data && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-200">
            <Users className="w-4 h-4 text-indigo-400" />
            <span>Featured Producers & Creators</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {topCreatorsQuery.data.map((creator) => (
              <UserCard key={creator.id} user={creator} />
            ))}
          </div>
        </div>
      )}

      {/* Video Results */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-100">
            {isFiltered ? 'Matching Productions' : 'Full Video Catalog'}
          </h3>
          {pagination && (
            <span className="text-xs text-slate-400 font-mono">
              Showing {mediaItems.length} of {pagination.totalItems} videos
            </span>
          )}
        </div>

        <MediaGrid
          media={mediaItems}
          isLoading={isLoading}
          emptyTitle="No videos found"
          emptyDescription="We could not find any productions matching your query or filter."
          emptyActionLabel="Clear All Filters"
          onEmptyAction={clearAllFilters}
          onDeleteMedia={deleteMedia}
        />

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
    </div>
  );
};
