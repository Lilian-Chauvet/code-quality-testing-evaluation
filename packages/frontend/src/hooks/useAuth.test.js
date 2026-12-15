import { renderHook, act } from '@testing-library/react';
import { useAuth } from './useAuth';

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
}));

beforeEach(() => {
  localStorage.clear();
});

describe('useAuth', () => {
  test('user est null sans données stockées', () => {
    const { result } = renderHook(() => useAuth());

    expect(result.current.user).toBeNull();
    expect(result.current.loading).toBe(false);
  });

  test('charge l utilisateur depuis le localStorage', () => {
    localStorage.setItem('token', 't');
    localStorage.setItem('user', JSON.stringify({ name: 'a' }));

    const { result } = renderHook(() => useAuth());

    expect(result.current.user).toEqual({ name: 'a' });
  });

  test('login enregistre et met à jour l utilisateur', () => {
    const { result } = renderHook(() => useAuth());

    act(() => {
      result.current.login('t', { name: 'a' });
    });

    expect(result.current.user).toEqual({ name: 'a' });
    expect(localStorage.getItem('token')).toBe('t');
  });

  test('logout vide tout et redirige vers /login', () => {
    localStorage.setItem('token', 't');
    localStorage.setItem('user', JSON.stringify({ name: 'a' }));
    const { result } = renderHook(() => useAuth());

    act(() => {
      result.current.logout();
    });

    expect(result.current.user).toBeNull();
    expect(localStorage.getItem('token')).toBeNull();
    expect(mockNavigate).toHaveBeenCalledWith('/login');
  });
});
