import { renderHook, act } from '@testing-library/react';
import axios from 'axios';
import { useApi } from './useApi';

jest.mock('axios', () => jest.fn());

beforeEach(() => {
  localStorage.clear();
});

describe('useApi', () => {
  test('get retourne les données et envoie le token', async () => {
    localStorage.setItem('token', 't');
    axios.mockResolvedValue({ data: { ok: true } });
    const { result } = renderHook(() => useApi());

    let data;
    await act(async () => {
      data = await result.current.get('/x');
    });

    expect(data).toEqual({ ok: true });
    expect(result.current.loading).toBe(false);
    expect(axios).toHaveBeenCalledWith(
      expect.objectContaining({ method: 'GET', url: '/x', headers: { Authorization: 'Bearer t' } }),
    );
  });

  test('post, put et delete appellent axios', async () => {
    axios.mockResolvedValue({ data: {} });
    const { result } = renderHook(() => useApi());

    await act(async () => {
      await result.current.post('/x', { a: 1 });
      await result.current.put('/x', { a: 1 });
      await result.current.delete('/x');
    });

    expect(axios).toHaveBeenCalledTimes(3);
  });

  test('stocke le message d erreur du serveur', async () => {
    axios.mockRejectedValue({ response: { data: { error: 'Boom' } } });
    const { result } = renderHook(() => useApi());

    await act(async () => {
      await expect(result.current.get('/x')).rejects.toBeDefined();
    });

    expect(result.current.error).toBe('Boom');
  });

  test('utilise un message par défaut sans réponse du serveur', async () => {
    axios.mockRejectedValue(new Error('network'));
    const { result } = renderHook(() => useApi());

    await act(async () => {
      await expect(result.current.get('/x')).rejects.toBeDefined();
    });

    expect(result.current.error).toBe('An error occurred');
  });
});
