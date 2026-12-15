import axios from 'axios';
import { loginUser, registerUser, getUsers, getProducts, createProduct, logout } from './api';

jest.mock('axios', () => ({ post: jest.fn(), get: jest.fn() }));

beforeEach(() => {
  localStorage.clear();
});

describe('api', () => {
  test('loginUser enregistre le token et l utilisateur', async () => {
    axios.post.mockResolvedValue({ data: { token: 't', user: { name: 'a' } } });

    await loginUser('u', 'p');

    expect(localStorage.getItem('token')).toBe('t');
    expect(localStorage.getItem('user')).toBe(JSON.stringify({ name: 'a' }));
  });

  test('loginUser relance les données de l erreur', async () => {
    axios.post.mockRejectedValue({ response: { data: { error: 'bad' } } });

    await expect(loginUser('u', 'p')).rejects.toEqual({ error: 'bad' });
  });

  test('registerUser enregistre le token', async () => {
    axios.post.mockResolvedValue({ data: { token: 't' } });

    await registerUser({ username: 'u' });

    expect(localStorage.getItem('token')).toBe('t');
  });

  test('getUsers envoie le token et retourne les données', async () => {
    localStorage.setItem('token', 't');
    axios.get.mockResolvedValue({ data: [1, 2] });

    const users = await getUsers();

    expect(users).toEqual([1, 2]);
    expect(axios.get).toHaveBeenCalledWith(expect.stringContaining('/auth/users'), {
      headers: { Authorization: 'Bearer t' },
    });
  });

  test('getProducts calcule isCheapest et moreExpensiveCount', async () => {
    axios.get.mockResolvedValue({
      data: {
        data: [
          { id: 1, price: 10 },
          { id: 2, price: 20 },
        ],
      },
    });

    const products = await getProducts();

    expect(products[0]).toMatchObject({ isCheapest: true, moreExpensiveCount: 1 });
    expect(products[1]).toMatchObject({ isCheapest: false, moreExpensiveCount: 0 });
  });

  test('getProducts retourne [] en cas d erreur', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    axios.get.mockRejectedValue(new Error('fail'));

    expect(await getProducts()).toEqual([]);
  });

  test('createProduct retourne la réponse', async () => {
    axios.post.mockResolvedValue({ data: { id: 1 } });

    expect(await createProduct({ name: 'x' })).toEqual({ id: 1 });
  });

  test('logout supprime token et user', () => {
    localStorage.setItem('token', 't');
    localStorage.setItem('user', '{}');

    logout();

    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('user')).toBeNull();
  });
});
