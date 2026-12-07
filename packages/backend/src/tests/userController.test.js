
jest.mock('../db/database');

const db = require('../db/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userController = require('../controllers/userController');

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

describe('UserController', () => {

    test('registerUser crée un utilisateur', () => {
        req.body = {
            username: 'test',
            password: 'password123',
            firstname: 'Jean',
            lastname: 'Dupont'
        };

        database.run.mockImplementation(function (sql, params, callback) {
            callback.call({ lastID: 1 }, null);
        });

        userController.registerUser(req, res);

        expect(res.status).toHaveBeenCalledWith(201);
        expect(res.json).toHaveBeenCalledWith({
            auth: true,
            token: expect.any(String)
        });

        expect(bcrypt.compareSync('password123', database.run.mock.calls[0][1][1])).toBe(true);
    });

    test('loginUser authentifie un utilisateur', () => {
        req.body = { username: 'test', password: 'password123' };

        const password = bcrypt.hashSync('password123', 8);

        database.get.mockImplementation((sql, params, callback) => {
            callback(null, {
                id: 1,
                username: 'test',
                password,
                firstname: 'Jean',
                lastname: 'Dupont'
            });
        });

        userController.loginUser(req, res);

        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
            auth: true,
            token: expect.any(String),
            user: expect.objectContaining({ username: 'test' })
        }));
    });

    test('loginUser refuse un mauvais mot de passe', () => {
        req.body = { username: 'test', password: 'wrong' };

        database.get.mockImplementation((sql, params, callback) => {
            callback(null, {
                id: 1,
                password: bcrypt.hashSync('password123', 8)
            });
        });

        userController.loginUser(req, res);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({ auth: false, token: null });
    });

    test('getAllUsers retourne les utilisateurs', () => {
        database.all.mockImplementation((sql, params, callback) => {
            callback(null, [{ id: 1, username: 'test' }]);
        });

        userController.getAllUsers(req, res);

        expect(res.json).toHaveBeenCalledWith([
            { id: 1, username: 'test' }
        ]);
    });

    test('findSimilarUsernames détecte les noms proches', () => {
        database.all.mockImplementation((sql, params, callback) => {
            callback(null, [
                { username: 'Thomas' },
                { username: 'Thomaz' },
                { username: 'Pierre' }
            ]);
        });

        userController.findSimilarUsernames(req, res);

        expect(res.json).toHaveBeenCalledWith({
            similar: [{ user1: 'Thomas', user2: 'Thomaz', distance: 1 }],
            totalComparisons: 3
        });
    });


    test('registerUser gère une erreur SQL', () => {
        req.body = {
            username: 'test',
            password: 'password123',
            firstname: 'Jean',
            lastname: 'Dupont'
        };

        jest.spyOn(console, 'error').mockImplementation(() => {});

        database.run.mockImplementation(function (sql, params, callback) {
            callback(new Error('Insert failed'));
        });

        userController.registerUser(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({
            error: 'Error creating user'
        });
    });

    test('loginUser refuse un utilisateur inexistant', () => {
        req.body = { username: 'unknown', password: 'password123' };

        database.get.mockImplementation((sql, params, callback) => {
            callback(null, undefined);
        });

        userController.loginUser(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({
            error: 'No user found.'
        });
    });

    test('loginUser gère une erreur SQL', () => {
        req.body = { username: 'test', password: 'password123' };

        database.get.mockImplementation((sql, params, callback) => {
            callback(new Error('Database error'));
        });

        userController.loginUser(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({
            error: 'Error on the server.'
        });
    });

    test('getAllUsers gère une erreur SQL', () => {
        jest.spyOn(console, 'error').mockImplementation(() => {});

        database.all.mockImplementation((sql, params, callback) => {
            callback(new Error('Database error'));
        });

        userController.getAllUsers(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({
            error: 'Error getting users'
        });
    });

    test('findSimilarUsernames gère une erreur SQL', () => {
        database.all.mockImplementation((sql, params, callback) => {
            callback(new Error('Database error'));
        });

        userController.findSimilarUsernames(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({
            error: 'Database error'
        });
    });

});
