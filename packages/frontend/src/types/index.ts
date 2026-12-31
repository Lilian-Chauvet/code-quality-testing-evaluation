export interface Product {
  id: number;
  name: string;
  price: number;
  stock: number;
  created_at: string;
  updated_at: string | null;
}

export type ProductInput = Pick<Product, 'name'> & Partial<Pick<Product, 'price' | 'stock'>>;

export type NewProduct = Pick<Product, 'name' | 'price' | 'stock'>;

export interface UserInput {
  firstname: string;
  lastname: string;
  username: string;
  password: string;
}

export interface AuthUser {
  id: number;
  username: string;
  firstname: string | null;
  lastname: string | null;
}

export interface PublicUser extends AuthUser {
  created_at: string;
}

export interface AuthResponse {
  auth: boolean;
  token: string;
}

export interface LoginResponse extends AuthResponse {
  user: AuthUser;
}
