import type { Request, Response } from 'express';
import type { RunResult } from 'sqlite3';
import { getDb } from '../db/database';
import type { Product, ProductInput } from '../types';

type ProductWithDetails = Product & { cheaperCount?: number; avgPrice?: number };

export const getAllProducts = (_req: Request, res: Response): void => {
  const database = getDb();

  database.all('SELECT * FROM products', [], async (error: Error | null, products: ProductWithDetails[]) => {
    if (error) {
      res.status(400).json({ error: error.message });
      return;
    }

    const productsWithDetails: ProductWithDetails[] = [];

    for (const product of products) {
      await new Promise<void>((resolve) => {
        database.get(
          'SELECT COUNT(*) as total FROM products WHERE price <= ?',
          [product.price],
          (err: Error | null, result?: { total: number }) => {
            if (!err && result) {
              product.cheaperCount = result.total;
            }
            resolve();
          }
        );
      });

      await new Promise<void>((resolve) => {
        database.get(
          'SELECT AVG(price) as avg FROM products',
          [],
          (err: Error | null, result?: { avg: number }) => {
            if (!err && result) {
              product.avgPrice = result.avg;
            }
            resolve();
          }
        );
      });

      productsWithDetails.push(product);
    }

    res.json({
      message: 'success',
      data: productsWithDetails
    });
  });
};

export const createProduct = (req: Request<object, unknown, ProductInput>, res: Response): void => {
  const { name, price, stock } = req.body;
  const database = getDb();

  database.run(
    'INSERT INTO products (name, price, stock) VALUES (?, ?, ?)',
    [name, price, stock],
    function (this: RunResult, err: Error | null) {
      if (err) {
        console.error(err);
        res.status(500).json({ error: 'Error creating product' });
        return;
      }
      res.status(201).json({
        id: this.lastID,
        name,
        price,
        stock
      });
    }
  );
};

export const getProduct = (req: Request<{ id: string }>, res: Response): void => {
  const { id } = req.params;
  const database = getDb();

  database.get(
    'SELECT * FROM products WHERE id = ?',
    [id],
    (error: Error | null, result?: Product) => {
      if (error) {
        res.status(400).json({ error: error.message });
        return;
      }
      res.json({
        message: 'success',
        data: result
      });
    }
  );
};

export const updateStock = (
  req: Request<{ id: string }, unknown, { stock: number }>,
  res: Response
): void => {
  const { id } = req.params;
  const { stock } = req.body;
  const database = getDb();

  database.run(
    'UPDATE products SET stock = ? WHERE id = ?',
    [stock, id],
    function (this: RunResult, err: Error | null) {
      if (err) {
        res.status(500).json({ error: 'Failed to update stock' });
        return;
      }
      if (this.changes === 0) {
        res.status(404).json({ error: 'Product not found' });
        return;
      }
      res.json({ success: true });
    }
  );
};
