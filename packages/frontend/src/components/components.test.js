import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ErrorBoundary from './ErrorBoundary';
import LoadingSpinner from './LoadingSpinner';
import Navigation from './Navigation';
import { logout } from '../services/api';

jest.mock('../services/api', () => ({ logout: jest.fn() }));

beforeEach(() => {
  localStorage.clear();
});

describe('LoadingSpinner', () => {
  test('s affiche', () => {
    const { container } = render(<LoadingSpinner />);

    expect(container.firstChild).toBeTruthy();
  });
});

describe('Navigation', () => {
  const renderNav = (onLogout = jest.fn()) =>
    render(
      <MemoryRouter>
        <Navigation onLogout={onLogout} />
      </MemoryRouter>,
    );

  test('affiche le prénom de l utilisateur', () => {
    localStorage.setItem('user', JSON.stringify({ firstname: 'John' }));

    renderNav();

    expect(screen.getByText(/John/)).toBeTruthy();
    expect(screen.getByText('Users')).toBeTruthy();
    expect(screen.getByText('Products')).toBeTruthy();
  });

  test('affiche User par défaut', () => {
    renderNav();

    expect(screen.getByText(/, User/)).toBeTruthy();
  });

  test('le bouton Logout déconnecte', () => {
    localStorage.setItem('user', JSON.stringify({ firstname: 'John' }));
    const onLogout = jest.fn();
    renderNav(onLogout);

    fireEvent.click(screen.getByText('Logout'));

    expect(onLogout).toHaveBeenCalled();
    expect(logout).toHaveBeenCalled();
  });
});

describe('ErrorBoundary', () => {
  test('affiche les enfants sans erreur', () => {
    render(
      <ErrorBoundary>
        <p>ok</p>
      </ErrorBoundary>,
    );

    expect(screen.getByText('ok')).toBeTruthy();
  });

  test('affiche le message d erreur quand un enfant plante', () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    jest.spyOn(console, 'log').mockImplementation(() => {});
    const Bomb = () => {
      throw new Error('boom');
    };

    render(
      <ErrorBoundary>
        <Bomb />
      </ErrorBoundary>,
    );

    expect(screen.getByText('Something went wrong!')).toBeTruthy();
    expect(screen.getByText(/boom/)).toBeTruthy();
  });
});
