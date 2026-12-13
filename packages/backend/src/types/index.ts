import type { Request } from 'express';
import type { JwtPayload } from 'jsonwebtoken';

export interface Product {
  id: number;
  name: string;
  price: number;
  stock: number;
  created_at: string;
  updated_at: string | null;
}

export type ProductInput = Pick<Product, 'name'> & Partial<Pick<Product, 'price' | 'stock'>>;

export interface User {
  id: number;
  firstname: string | null;
  lastname: string | null;
  username: string;
  password: string;
  created_at: string;
  updated_at: string | null;
}

export type PublicUser = Omit<User, 'password'>;

export interface TokenPayload extends JwtPayload {
  id: number;
  username?: string;
}

export interface AuthRequest extends Request {
  user?: TokenPayload | string | JwtPayload;
}
