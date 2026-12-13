import type { NextFunction, Request, Response } from 'express';
import { Router } from 'express';
import * as productController from '../controllers/productController';
import auth from '../middleware/auth';

const router = Router();

router.get('/products', auth, productController.getAllProducts);
router.post('/products', auth, productController.createProduct);
router.get('/products/:id', auth, productController.getProduct);
router.patch('/products/:id/stock', auth, productController.updateStock);

router.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong!' });
});

export default router;
