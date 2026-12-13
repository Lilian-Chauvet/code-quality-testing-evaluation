import bcrypt from 'bcryptjs';
import type { Database } from 'sqlite3';

interface CountRow {
  count: number;
}

type SampleProduct = [name: string, price: number, stock: number];

const SAMPLE_PRODUCTS: SampleProduct[] = [
  ['Laptop', 999.99, 10],
  ['Smartphone', 499.99, 15],
  ['Headphones', 79.99, 20]
];

const initDatabase = (db: Database): Promise<void> => {
  return new Promise<void>((resolve, reject) => {
    db.serialize(() => {
      // Create Users table
      db.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          firstname TEXT,
          lastname TEXT,
          username TEXT UNIQUE,
          password TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME
        )
      `, (err: Error | null) => {
        if (err) {
          console.error('Error creating users table:', err);
          reject(err);
        }
      });

      // Create Products table
      db.run(`
        CREATE TABLE IF NOT EXISTS products (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          price REAL DEFAULT 0,
          stock INTEGER DEFAULT 0,
          created_at DATETIME DEFAULT (datetime('now')),
          updated_at DATETIME
        )
      `, (err: Error | null) => {
        if (err) {
          console.error('Error creating products table:', err);
          reject(err);
        }
      });

      // Add sample data if tables are empty
      db.get<CountRow>('SELECT COUNT(*) as count FROM users', [], (err: Error | null, result?: CountRow) => {
        if (err) {
          console.error('Error checking users:', err);
          reject(err);
          return;
        }

        if (result?.count === 0) {
          const hashedPassword = bcrypt.hashSync('admin123', 8);

          db.run(`
            INSERT INTO users (firstname, lastname, username, password)
            VALUES (?, ?, ?, ?)
          `,
          ['Admin', 'User', 'admin', hashedPassword],
          (insertErr: Error | null) => {
            if (insertErr) {
              console.error('Error creating admin user:', insertErr);
              reject(insertErr);
            }
          });
        }
      });

      db.get<CountRow>('SELECT COUNT(*) as count FROM products', [], (err: Error | null, result?: CountRow) => {
        if (err) {
          console.error('Error checking products:', err);
          reject(err);
          return;
        }

        if (result?.count === 0) {
          SAMPLE_PRODUCTS.forEach(([name, price, stock]) => {
            db.run(
              'INSERT INTO products (name, price, stock) VALUES (?, ?, ?)',
              [name, price, stock],
              (insertErr: Error | null) => {
                if (insertErr) console.error('Error inserting product:', name, insertErr);
              }
            );
          });
        }
      });

      resolve();
    });
  });
};

export default initDatabase;
