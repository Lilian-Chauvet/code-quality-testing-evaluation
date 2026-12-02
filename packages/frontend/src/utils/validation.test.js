import {
  validateEmail,
  validatePassword,
  validateUser,
  validateProduct,
} from './validation'

describe('validateEmail', () => {
  test('accepts a valid email', () => {
    expect(validateEmail('test@example.com')).toBe(true)
  })

  test('rejects an invalid email', () => {
    expect(validateEmail('test@example')).toBe(false)
  })

  test('rejects an email without @', () => {
    expect(validateEmail('testexample.com')).toBe(false)
  })
})

describe('validatePassword', () => {
  test('accepts a valid password', () => {
    expect(validatePassword('Password123')).toEqual({
      isValid: true,
      errors: [],
    })
  })

  test('rejects a password shorter than 8 characters', () => {
    const result = validatePassword('Pass1')

    expect(result.isValid).toBe(false)
    expect(result.errors).toContain(
      'Password must be at least 8 characters'
    )
  })

  test('rejects a password without uppercase', () => {
    const result = validatePassword('password123')

    expect(result.isValid).toBe(false)
    expect(result.errors).toContain('Password must contain uppercase')
  })

  test('rejects a password without lowercase', () => {
    const result = validatePassword('PASSWORD123')

    expect(result.isValid).toBe(false)
    expect(result.errors).toContain('Password must contain lowercase')
  })

  test('rejects a password without number', () => {
    const result = validatePassword('Password')

    expect(result.isValid).toBe(false)
    expect(result.errors).toContain('Password must contain number')
  })
})

describe('validateUser', () => {
  test('accepts a valid user', () => {
    const user = {
      firstname: 'John',
      lastname: 'Doe',
      username: 'johndoe',
      password: 'Password123',
    }

    expect(validateUser(user)).toEqual({
      isValid: true,
      errors: {},
    })
  })

  test('requires firstname', () => {
    const user = {
      lastname: 'Doe',
      username: 'johndoe',
      password: 'Password123',
    }

    const result = validateUser(user)

    expect(result.isValid).toBe(false)
    expect(result.errors.firstname).toBe('First name is required')
  })

  test('requires lastname', () => {
    const user = {
      firstname: 'John',
      username: 'johndoe',
      password: 'Password123',
    }

    const result = validateUser(user)

    expect(result.isValid).toBe(false)
    expect(result.errors.lastname).toBe('Last name is required')
  })

  test('requires username', () => {
    const user = {
      firstname: 'John',
      lastname: 'Doe',
      password: 'Password123',
    }

    const result = validateUser(user)

    expect(result.isValid).toBe(false)
    expect(result.errors.username).toBe('Username is required')
  })

  test('rejects a username shorter than 3 characters', () => {
    const user = {
      firstname: 'John',
      lastname: 'Doe',
      username: 'ab',
      password: 'Password123',
    }

    const result = validateUser(user)

    expect(result.isValid).toBe(false)
    expect(result.errors.username).toBe('Username too short')
  })

  test('requires password', () => {
    const user = {
      firstname: 'John',
      lastname: 'Doe',
      username: 'johndoe',
    }

    const result = validateUser(user)

    expect(result.isValid).toBe(false)
    expect(result.errors.password).toBe('Password is required')
  })

  test('rejects an invalid password', () => {
    const user = {
      firstname: 'John',
      lastname: 'Doe',
      username: 'johndoe',
      password: 'password',
    }

    const result = validateUser(user)

    expect(result.isValid).toBe(false)
    expect(result.errors.password).toContain(
      'Password must contain uppercase'
    )
  })
})

describe('validateProduct', () => {
  test('accepts a valid product', () => {
    const product = {
      name: 'Laptop',
      price: 999,
      stock: 10,
    }

    expect(validateProduct(product)).toEqual({
      valid: true,
      errors: {},
    })
  })

  test('requires a product name', () => {
    const product = {
      name: '',
      price: 999,
      stock: 10,
    }

    const result = validateProduct(product)

    expect(result.valid).toBe(false)
    expect(result.errors.name).toBe('Name is required')
  })

  test('rejects a non-numeric price', () => {
    const product = {
      name: 'Laptop',
      price: 'abc',
      stock: 10,
    }

    const result = validateProduct(product)

    expect(result.valid).toBe(false)
    expect(result.errors.price).toBe('Valid price is required')
  })

  test('rejects a negative price', () => {
    const product = {
      name: 'Laptop',
      price: -10,
      stock: 10,
    }

    const result = validateProduct(product)

    expect(result.valid).toBe(false)
    expect(result.errors.price).toBe('Price must be positive')
  })

  test('rejects a non-numeric stock', () => {
    const product = {
      name: 'Laptop',
      price: 999,
      stock: 'abc',
    }

    const result = validateProduct(product)

    expect(result.valid).toBe(false)
    expect(result.errors.stock).toContain('Stock must be a number')
  })

  test('rejects negative stock', () => {
    const product = {
      name: 'Laptop',
      price: 999,
      stock: -5,
    }

    const result = validateProduct(product)

    expect(result.valid).toBe(true)
    expect(result.errors.stock).toContain('Stock cannot be negative')
  })
})