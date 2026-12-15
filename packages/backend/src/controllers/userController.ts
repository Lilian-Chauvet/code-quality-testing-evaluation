import bcrypt from 'bcryptjs';
import type { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import type { RunResult } from 'sqlite3';
import { config } from '../config';
import { getDb } from '../db/database';
import type { PublicUser, User } from '../types';

interface RegisterBody {
  username: string;
  password: string;
  firstname?: string;
  lastname?: string;
}

interface LoginBody {
  username: string;
  password: string;
}

const signToken = (id: number): string =>
  jwt.sign({ id }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });

export const registerUser = (req: Request<object, unknown, RegisterBody>, res: Response): void => {
  const { username, password, firstname, lastname } = req.body;

  const hashedPassword = bcrypt.hashSync(password, 8);

  const database = getDb();

  database.run(
    'INSERT INTO users (username, password, firstname, lastname) VALUES (?, ?, ?, ?)',
    [username, hashedPassword, firstname, lastname],
    function (this: RunResult, err: Error | null) {
      if (err) {
        if ((err as Error & { code?: string }).code === 'SQLITE_CONSTRAINT') {
          res.status(409).json({ error: 'Username already taken' });
          return;
        }
        console.error(err);
        res.status(500).json({ error: 'Error creating user' });
        return;
      }

      res.status(201).json({ auth: true, token: signToken(this.lastID) });
    }
  );
};

export const loginUser = (req: Request<object, unknown, LoginBody>, res: Response): void => {
  const { username, password } = req.body;

  const database = getDb();

  database.get(
    'SELECT * FROM users WHERE username = ?',
    [username],
    (err: Error | null, user?: User) => {
      if (err) {
        res.status(500).json({ error: 'Error on the server.' });
        return;
      }
      if (!user) {
        res.status(404).json({ error: 'No user found.' });
        return;
      }

      const passwordIsValid = bcrypt.compareSync(password, user.password);
      if (!passwordIsValid) {
        res.status(401).json({ auth: false, token: null });
        return;
      }

      res.status(200).json({
        auth: true,
        token: signToken(user.id),
        user: {
          id: user.id,
          username: user.username,
          firstname: user.firstname,
          lastname: user.lastname
        }
      });
    }
  );
};

export const getAllUsers = (_req: Request, res: Response): void => {
  const database = getDb();

  database.all(
    'SELECT id, username, firstname, lastname, created_at FROM users',
    [],
    (err: Error | null, users: PublicUser[]) => {
      if (err) {
        console.error(err);
        res.status(500).json({ error: 'Error getting users' });
        return;
      }
      res.json(users);
    }
  );
};

const levenshtein = (a: string, b: string): number => {
  const matrix: number[][] = [];
  for (let x = 0; x <= a.length; x++) {
    matrix[x] = [x];
  }
  for (let y = 0; y <= b.length; y++) {
    matrix[0][y] = y;
  }

  for (let x = 1; x <= a.length; x++) {
    for (let y = 1; y <= b.length; y++) {
      if (a.charAt(x - 1) === b.charAt(y - 1)) {
        matrix[x][y] = matrix[x - 1][y - 1];
      } else {
        matrix[x][y] = Math.min(
          matrix[x - 1][y - 1] + 1,
          matrix[x][y - 1] + 1,
          matrix[x - 1][y] + 1
        );
      }
    }
  }

  return matrix[a.length][b.length];
};

export const findSimilarUsernames = (_req: Request, res: Response): void => {
  const database = getDb();

  database.all('SELECT username FROM users', [], (err: Error | null, users: Pick<User, 'username'>[]) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    const similar: { user1: string; user2: string; distance: number }[] = [];

    for (let i = 0; i < users.length; i++) {
      for (let j = i + 1; j < users.length; j++) {
        const distance = levenshtein(users[i].username.toLowerCase(), users[j].username.toLowerCase());
        if (distance <= 2) {
          similar.push({ user1: users[i].username, user2: users[j].username, distance });
        }
      }
    }

    res.json({ similar, totalComparisons: (users.length * (users.length - 1)) / 2 });
  });
};
