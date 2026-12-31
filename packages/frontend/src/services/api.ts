import axios from 'axios';
import type { AuthResponse, LoginResponse, NewProduct, Product, PublicUser, UserInput } from '../types';

const API_URL = 'http://localhost:3001/api';

export const loginUser = async (username: string, password: string) => {
  const response = await axios.post<LoginResponse>(`${API_URL}/auth/login`, {
    username,
    password
  });
  localStorage.setItem('token', response.data.token);
  localStorage.setItem('user', JSON.stringify(response.data.user));
  return response.data;
};

export const registerUser = async (userData: UserInput) => {
  const response = await axios.post<AuthResponse>(`${API_URL}/auth/register`, userData);
  localStorage.setItem('token', response.data.token);
  return response.data;
};

export async function getUsers() {
  const token = localStorage.getItem('token');
  return axios.get<PublicUser[]>(`${API_URL}/auth/users`, {
    headers: { Authorization: `Bearer ${token}` }
  }).then(response => response.data);
}

export const getProducts = async () => {
  try {
    const token = localStorage.getItem('token');
    const response = await axios.get<{ data: Product[] }>(`${API_URL}/products`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    const products = response.data.data;

    const processedProducts = [];
    for (let i = 0; i < products.length; i++) {
      const product = products[i];

      let isCheapest = true;
      for (let j = 0; j < products.length; j++) {
        if (i !== j && products[j].price < product.price) {
          isCheapest = false;
          break;
        }
      }

      let moreExpensiveCount = 0;
      for (let j = 0; j < products.length; j++) {
        if (products[j].price > product.price) {
          moreExpensiveCount++;
        }
      }

      processedProducts.push({
        ...product,
        isCheapest,
        moreExpensiveCount
      });
    }

    return processedProducts;
  } catch (err) {
    console.error('Error fetching products:', err);
    return [];
  }
};

export const createProduct = async (productData: NewProduct) => {
  const token = localStorage.getItem('token');
  const response = await axios.post(`${API_URL}/products`, productData, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};
