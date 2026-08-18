import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { SearchBar } from '@/features/search/components/SearchBar';

describe('SearchBar Component', () => {
  it('renders search input with placeholder', () => {
    render(
      <BrowserRouter>
        <SearchBar placeholder="Search creations..." />
      </BrowserRouter>
    );

    expect(screen.getByPlaceholderText('Search creations...')).toBeInTheDocument();
  });

  it('triggers debounced onSearch callback when typing', async () => {
    const handleSearch = vi.fn();
    render(
      <BrowserRouter>
        <SearchBar onSearch={handleSearch} />
      </BrowserRouter>
    );

    const input = screen.getByRole('searchbox');
    fireEvent.change(input, { target: { value: 'nebula' } });

    expect(input).toHaveValue('nebula');

    await waitFor(
      () => {
        expect(handleSearch).toHaveBeenCalledWith('nebula');
      },
      { timeout: 500 }
    );
  });
});
