import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { FollowButton } from '@/features/users/components/FollowButton';

describe('FollowButton Component', () => {
  it('renders "Follow" initially when isFollowing is false', () => {
    render(<FollowButton userId="user-elena" isFollowing={false} />);
    expect(screen.getByText('Follow')).toBeInTheDocument();
  });

  it('renders "Following" when isFollowing is true', () => {
    render(<FollowButton userId="user-elena" isFollowing={true} />);
    expect(screen.getByText('Following')).toBeInTheDocument();
  });
});
