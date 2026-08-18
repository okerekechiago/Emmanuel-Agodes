import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { LoginForm } from '@/features/auth/components/LoginForm';

describe('LoginForm Component (AGODES)', () => {
  it('renders email and password inputs and role fill buttons', () => {
    render(
      <BrowserRouter>
        <LoginForm />
      </BrowserRouter>
    );

    expect(screen.getByLabelText(/Email Address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Fill Creator/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Fill Consumer/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sign In to AGODES/i })).toBeInTheDocument();
  });

  it('populates Creator credentials when "Fill Creator" button is clicked', async () => {
    render(
      <BrowserRouter>
        <LoginForm />
      </BrowserRouter>
    );

    const fillCreatorBtn = screen.getByRole('button', { name: /Fill Creator/i });
    fireEvent.click(fillCreatorBtn);

    const emailInput = screen.getByLabelText(/Email Address/i) as HTMLInputElement;
    const passwordInput = screen.getByLabelText(/Password/i) as HTMLInputElement;

    expect(emailInput.value).toBe('creator@agodes.io');
    expect(passwordInput.value).toBe('AgodesPass123!');
  });

  it('populates Consumer credentials when "Fill Consumer" button is clicked', async () => {
    render(
      <BrowserRouter>
        <LoginForm />
      </BrowserRouter>
    );

    const fillConsumerBtn = screen.getByRole('button', { name: /Fill Consumer/i });
    fireEvent.click(fillConsumerBtn);

    const emailInput = screen.getByLabelText(/Email Address/i) as HTMLInputElement;
    const passwordInput = screen.getByLabelText(/Password/i) as HTMLInputElement;

    expect(emailInput.value).toBe('consumer@agodes.io');
    expect(passwordInput.value).toBe('AgodesPass123!');
  });
});
