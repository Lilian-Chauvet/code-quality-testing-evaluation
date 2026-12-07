jest.mock('sqlite3', () => ({
    verbose: () => ({
        Database: jest.fn()
    })
}));

jest.mock('../db/migrations/init', () => jest.fn());

let sqlite3;
let initDatabase;

describe('Database', () => {
    let dbModule;
    let fakeDb;

    beforeEach(() => {
        jest.resetModules();

        sqlite3 = require('sqlite3').verbose();
        initDatabase = require('../db/migrations/init');

        fakeDb = {
            close: jest.fn(callback => callback(null))
        };

        sqlite3.Database.mockImplementation((path, callback) => {
            callback(null);
            return fakeDb;
        });

        initDatabase.mockResolvedValue();

        dbModule = require('../db/database');

        jest.spyOn(console, 'log').mockImplementation(() => {});
        jest.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    test('getDb refuse une connexion inexistante', () => {
        expect(() => dbModule.getDb()).toThrow(
            'Database not connected. Call connect() first.'
        );
    });

    test('connect établit une connexion', async () => {
        const database = await dbModule.connect();

        expect(database).toBe(fakeDb);
        expect(initDatabase).toHaveBeenCalledWith(fakeDb);
        expect(dbModule.getDb()).toBe(fakeDb);
    });

    test('connect réutilise une connexion existante', async () => {
        const first = await dbModule.connect();
        const second = await dbModule.connect();

        expect(first).toBe(second);
        expect(sqlite3.Database).toHaveBeenCalledTimes(1);
    });

    test('closeConnection ferme la connexion', async () => {
        await dbModule.connect();
        await dbModule.closeConnection();

        expect(fakeDb.close).toHaveBeenCalled();
        expect(() => dbModule.getDb()).toThrow();
    });

    test('closeConnection sans connexion ne provoque pas d erreur', async () => {
        await expect(dbModule.closeConnection()).resolves.toBeUndefined();
    });

    test('connect gère une erreur de connexion', async () => {
        sqlite3.Database.mockImplementation((path, callback) => {
            callback(new Error('Connection failed'));
            return fakeDb;
        });

        await expect(dbModule.connect()).rejects.toThrow('Connection failed');
    });

    test('connect gère une erreur d initialisation', async () => {
        initDatabase.mockRejectedValue(new Error('Init failed'));

        await expect(dbModule.connect()).rejects.toThrow('Init failed');
    });

    test('closeConnection gère une erreur de fermeture', async () => {
        await dbModule.connect();

        fakeDb.close.mockImplementation(callback => {
            callback(new Error('Close failed'));
        });

        await expect(dbModule.closeConnection()).rejects.toThrow('Close failed');
    });
});
