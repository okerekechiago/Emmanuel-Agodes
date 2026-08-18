import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { MediaCard } from '@/components/media/MediaCard';
import { VideoItem } from '@/types';

const mockVideo: VideoItem = {
  id: 'test-vid-1',
  title: 'Cyberpunk Metropolis 2099',
  description: 'Futuristic sci-fi film',
  publisher: 'Aetheria Studios',
  producer: 'Alex Rivers',
  genre: 'Sci-Fi & Cyberpunk',
  ageRating: '16+',
  type: 'video',
  videoUrl: 'https://example.com/video.mp4',
  thumbnailUrl: 'https://example.com/thumb.jpg',
  mimeType: 'video/mp4',
  fileSizeBytes: 10485760,
  durationSeconds: 125,
  uploadDate: '2026-02-10T14:30:00Z',
  creatorId: 'user-1',
  creator: {
    id: 'user-1',
    username: 'alex',
    displayName: 'Alex Rivers',
    handle: '@alex',
    avatarUrl: 'https://example.com/alex.jpg',
    role: 'creator',
    isVerified: true,
  },
  visibility: 'public',
  viewsCount: 1540,
  likesCount: 342,
  commentsCount: 28,
  sharesCount: 10,
  ratings: {
    average: 4.8,
    count: 120,
    userRating: 5,
  },
  tags: ['cyberpunk', 'sci-fi'],
  createdAt: '2026-02-10T14:30:00Z',
  updatedAt: '2026-02-10T14:30:00Z',
};

describe('MediaCard Component (AGODES)', () => {
  it('renders video title, publisher, producer, genre, and age rating badge', () => {
    render(
      <BrowserRouter>
        <MediaCard media={mockVideo} />
      </BrowserRouter>
    );

    expect(screen.getByText('Cyberpunk Metropolis 2099')).toBeInTheDocument();
    expect(screen.getByText('Aetheria Studios')).toBeInTheDocument();
    expect(screen.getByText('Alex Rivers')).toBeInTheDocument();
    expect(screen.getByText('Sci-Fi & Cyberpunk')).toBeInTheDocument();
    expect(screen.getByText('16+')).toBeInTheDocument();
    expect(screen.getByText('4.8')).toBeInTheDocument();
  });

  it('renders video duration badge correctly', () => {
    render(
      <BrowserRouter>
        <MediaCard media={mockVideo} />
      </BrowserRouter>
    );

    expect(screen.getByText('2:05')).toBeInTheDocument();
  });
});
