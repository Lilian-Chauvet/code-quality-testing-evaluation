import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Register from './Register';
import { registerUser } from '../services/api';

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));
jest.mock('../services/api', () => ({ registerUser: jest.fn() }));

const renderRegister = () =>
  render(
    <MemoryRouter>
      <Register />
    </MemoryRouter>,
  );

const fillAndSubmit = () => {
  fireEvent.change(screen.getByPlaceholderText('Username'), { target: { value: 'bob' } });
  fireEvent.click(screen.getByRole('button', { name: 'Register' }));
};

describe('Register', () => {
  test('inscrit puis redirige vers /products', async () => {
    registerUser.mockResolvedValue({});
    renderRegister();

    fillAndSubmit();

    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/products'));
    expect(registerUser).toHaveBeenCalledWith(expect.objectContaining({ username: 'bob' }));
  });

  test('affiche l erreur du serveur', async () => {
    registerUser.mockRejectedValue({ response: { data: { error: 'Taken' } } });
    renderRegister();

    fillAndSubmit();

    expect(await screen.findByText('Taken')).toBeTruthy();
  });
});
