import type { NextFunction, Response } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import type { AuthRequest } from '../types';

const auth = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const token = req.headers.authorization;

  if (!token) {
    res.status(401).json({ error: 'No token provided' });
    return;
  }

  try {
    const decoded = jwt.verify(token.split(' ')[1], config.jwtSecret);

    req.user = decoded;
    next();
  } catch (e) {
    console.error('Auth error:', e);
    res.status(401).json({ error: 'Failed to authenticate token' });
  }
};

export default auth;
