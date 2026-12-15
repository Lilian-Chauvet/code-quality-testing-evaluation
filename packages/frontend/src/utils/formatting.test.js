import { formatDate, formatPrice, formatStock, formatUserName, formatSearchTerm } from './formatting';

describe('formatDate', () => {
  test('formate une date', () => {
    expect(formatDate(new Date(2024, 0, 15))).toBe('15/1/2024');
  });

  test('retourne Invalid Date si la date est vide', () => {
    expect(formatDate(null)).toBe('Invalid Date');
  });
});

describe('formatPrice', () => {
  test('formate un prix avec séparateur de milliers', () => {
    expect(formatPrice(1234.5)).toBe('$1,234.50');
  });

  test('retourne $0.00 si vide ou invalide', () => {
    expect(formatPrice(0)).toBe('$0.00');
    expect(formatPrice('abc')).toBe('$0.00');
  });
});

describe('formatStock', () => {
  test('gère chaque niveau de stock', () => {
    expect(formatStock('abc')).toBe('Out of Stock');
    expect(formatStock(0)).toBe('Out of Stock');
    expect(formatStock(3)).toBe('Low Stock (3 left)');
    expect(formatStock(7)).toBe('Limited Stock (7 available)');
    expect(formatStock(20)).toBe('In Stock (20)');
  });
});

describe('formatUserName', () => {
  test('met une majuscule au nom et au prénom', () => {
    expect(formatUserName('john', 'doe')).toBe('John Doe');
  });

  test('gère un seul champ rempli', () => {
    expect(formatUserName('john', '')).toBe('John');
    expect(formatUserName('', 'doe')).toBe('Doe');
  });

  test('retourne Unknown User si tout est vide', () => {
    expect(formatUserName('', '')).toBe('Unknown User');
    expect(formatUserName(' ', ' ')).toBe('Unknown User');
  });
});

describe('formatSearchTerm', () => {
  test('met une majuscule à chaque mot', () => {
    expect(formatSearchTerm('hello  world')).toBe('Hello World');
  });

  test('retourne une chaîne vide si vide', () => {
    expect(formatSearchTerm('')).toBe('');
  });
});
