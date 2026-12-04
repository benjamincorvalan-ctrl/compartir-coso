const {
  randomBytes,
  scrypt: scryptCallback,
  timingSafeEqual
} = require('node:crypto');
const { promisify } = require('node:util');

const scrypt = promisify(scryptCallback);
const KEY_LENGTH = 64;

async function hashPassword(password) {
  if (typeof password !== 'string' || password.length === 0) {
    throw new TypeError('La contraseña debe ser un texto no vacío.');
  }

  const salt = randomBytes(16);
  const derivedKey = await scrypt(password, salt, KEY_LENGTH);

  // Guardamos el algoritmo, la versión, la sal y el resultado.
  return `scrypt$1$${salt.toString('hex')}$${derivedKey.toString('hex')}`;
}

async function verifyPassword(password, storedValue) {
  if (typeof password !== 'string' || typeof storedValue !== 'string') {
    return false;
  }

  const parts = storedValue.split('$');
  if (parts.length !== 4) return false;

  const [algorithm, version, saltHex, keyHex] = parts;

  if (
    algorithm !== 'scrypt' ||
    version !== '1' ||
    !/^[a-f0-9]{32}$/i.test(saltHex) ||
    !/^[a-f0-9]{128}$/i.test(keyHex)
  ) {
    return false;
  }

  const salt = Buffer.from(saltHex, 'hex');
  const expectedKey = Buffer.from(keyHex, 'hex');
  const actualKey = await scrypt(password, salt, KEY_LENGTH);

  return timingSafeEqual(expectedKey, actualKey);
}

module.exports = { hashPassword, verifyPassword };