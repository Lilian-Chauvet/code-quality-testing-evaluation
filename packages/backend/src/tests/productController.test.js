
jest.mock('../db/database');

const db = require('../db/database');
const productController = require('../controllers/productController');

let req, res, database;

beforeEach(() => {
    jest.clearAllMocks();

    req = { params: {}, body: {} };
    res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
    };

    database = {
        all: jest.fn(),
        get: jest.fn(),
        run: jest.fn()
    };

    db.getDb.mockReturnValue(database);
});

describe('ProductController', () => {

    test('getAllProducts retourne les produits', async () => {
        database.all.mockImplementation((sql, params, callback) => {
            callback(null, [{ id: 1, name: 'Pomme', price: 2 }]);
        });
    
        database.get
            .mockImplementationOnce((sql, params, callback) => {
                callback(null, { total: 1 });
            })
            .mockImplementationOnce((sql, params, callback) => {
                callback(null, { avg: 2 });
            });
    
        const responsePromise = new Promise((resolve) => {
            res.json.mockImplementation(resolve);
        });
    
        productController.getAllProducts(req, res);
    
        await responsePromise;
    
        expect(res.json).toHaveBeenCalledWith({
            message: 'success',
            data: [{
                id: 1,
                name: 'Pomme',
                price: 2,
                cheaperCount: 1,
                avgPrice: 2
            }]
        });
    });

    test('createProduct crée un produit', () => {
        req.body = { name: 'Pomme', price: 2, stock: 10 };

        database.run.mockImplementation(function (sql, params, callback) {
            callback.call({ lastID: 1 }, null);
        });

        productController.createProduct(req, res);

        expect(res.status).toHaveBeenCalledWith(201);
        expect(res.json).toHaveBeenCalledWith({
            id: 1, name: 'Pomme', price: 2, stock: 10
        });
    });

    test('getProduct retourne un produit', () => {
        req.params.id = 1;

        database.get.mockImplementation((sql, params, callback) => {
            callback(null, { id: 1, name: 'Pomme' });
        });

        productController.getProduct(req, res);

        expect(res.json).toHaveBeenCalledWith({
            message: 'success',
            data: { id: 1, name: 'Pomme' }
        });
    });

    test('updateStock modifie le stock', () => {
        req.params.id = 1;
        req.body.stock = 20;

        database.run.mockImplementation(function (sql, params, callback) {
            callback.call({ changes: 1 }, null);
        });

        productController.updateStock(req, res);

        expect(res.json).toHaveBeenCalledWith({ success: true });
    });

    test('updateStock retourne 404 si le produit existe pas', () => {
        req.params.id = 99;
        req.body.stock = 20;

        database.run.mockImplementation(function (sql, params, callback) {
            callback.call({ changes: 0 }, null);
        });

        productController.updateStock(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
    });

    
    test('getAllProducts gère une erreur SQL', () => {
        database.all.mockImplementation((sql, params, callback) => {
            callback(new Error('Database error'));
        });

        productController.getAllProducts(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({
            error: 'Database error'
        });
    });

    test('createProduct gère une erreur SQL', () => {
        req.body = { name: 'Pomme', price: 2, stock: 10 };

        jest.spyOn(console, 'error').mockImplementation(() => {});

        database.run.mockImplementation(function (sql, params, callback) {
            callback(new Error('Insert failed'));
        });

        productController.createProduct(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({
            error: 'Error creating product'
        });
    });

    test('getProduct gère une erreur SQL', () => {
        req.params.id = 1;

        database.get.mockImplementation((sql, params, callback) => {
            callback(new Error('Select failed'));
        });

        productController.getProduct(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({
            error: 'Select failed'
        });
    });

    test('updateStock gère une erreur SQL', () => {
        req.params.id = 1;
        req.body.stock = 20;

        database.run.mockImplementation(function (sql, params, callback) {
            callback(new Error('Update failed'));
        });

        productController.updateStock(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({
            error: 'Failed to update stock'
        });
    });

});
