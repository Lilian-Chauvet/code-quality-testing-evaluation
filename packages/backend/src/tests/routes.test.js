
jest.mock('../middleware/auth', () => jest.fn());

const auth = require('../middleware/auth');
const productRoutes = require('../routes/productRoutes');
const userRoutes = require('../routes/userRoutes');

describe('Product routes', () => {
    test('les routes produits sont enregistrées', () => {
        const routes = productRoutes.stack
            .filter(layer => layer.route)
            .map(layer => ({
                path: layer.route.path,
                methods: Object.keys(layer.route.methods)
            }));

        expect(routes).toEqual(expect.arrayContaining([
            { path: '/products', methods: ['get'] },
            { path: '/products', methods: ['post'] },
            { path: '/products/:id', methods: ['get'] },
            { path: '/products/:id/stock', methods: ['patch'] }
        ]));
    });

    test('les routes produits utilisent le middleware auth', () => {
        const routes = productRoutes.stack.filter(layer => layer.route);

        routes.forEach(route => {
            expect(route.route.stack[0].handle).toBe(auth);
        });
    });

    test('le middleware de gestion des erreurs retourne 500', () => {
        const errorHandler = productRoutes.stack
            .find(layer => layer.name === '<anonymous>').handle;

        const req = {};
        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        errorHandler(new Error('Test error'), req, res, jest.fn());

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({
            error: 'Something went wrong!'
        });
    });
});

describe('User routes', () => {
    test('les routes utilisateurs sont enregistrées', () => {
        const routes = userRoutes.stack
            .filter(layer => layer.route)
            .map(layer => ({
                path: layer.route.path,
                methods: Object.keys(layer.route.methods)
            }));

        expect(routes).toEqual(expect.arrayContaining([
            { path: '/register', methods: ['post'] },
            { path: '/login', methods: ['post'] },
            { path: '/users', methods: ['get'] },
            { path: '/similar-usernames', methods: ['get'] }
        ]));
    });

    test('les routes protégées utilisent auth', () => {
        const protectedRoutes = userRoutes.stack
            .filter(layer => layer.route && layer.route.path !== '/register'
                && layer.route.path !== '/login');

        protectedRoutes.forEach(route => {
            expect(route.route.stack[0].handle).toBe(auth);
        });
    });
});