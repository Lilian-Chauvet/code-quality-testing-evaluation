
jest.mock('jsonwebtoken');

const jwt = require('jsonwebtoken');
const auth = require('../middleware/auth');

describe('Auth middleware', () => {
    let req, res, next;

    beforeEach(() => {
        jest.clearAllMocks();

        req = { headers: {} };
        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };
        next = jest.fn();
    });

    test('refuse une requête sans token', () => {
        auth(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({
            error: 'No token provided'
        });
        expect(next).not.toHaveBeenCalled();
    });

    test('accepte un token valide', () => {
        req.headers.authorization = 'Bearer validToken';
        jwt.verify.mockReturnValue({ id: 1 });

        auth(req, res, next);

        expect(jwt.verify).toHaveBeenCalled();
        expect(req.user).toEqual({ id: 1 });
        expect(next).toHaveBeenCalled();
    });

    test('refuse un token invalide', () => {
        req.headers.authorization = 'Bearer invalidToken';
        jwt.verify.mockImplementation(() => {
            throw new Error('Invalid token');
        });

        auth(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({
            error: 'Failed to authenticate token'
        });
        expect(next).not.toHaveBeenCalled();
    });
});
