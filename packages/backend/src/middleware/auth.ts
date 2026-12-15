import type { NextFunction, Response } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import type { AuthRequest } from '../types';

const auth = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const [scheme, token] = req.headers.authorization?.split(' ') ?? [];

  // The frontend may send "Bearer null" / "Bearer undefined" when no one is logged in.
  if (scheme !== 'Bearer' || !token || token === 'null' || token === 'undefined') {
    res.status(401).json({ error: 'No token provided' });
    return;
  }

  try {
    const decoded = jwt.verify(token, config.jwtSecret);

    req.user = decoded;
    next();
  } catch (e) {
    console.warn('Auth error:', e instanceof Error ? e.message : e);
    res.status(401).json({ error: 'Failed to authenticate token' });
  }
};

export default auth;
