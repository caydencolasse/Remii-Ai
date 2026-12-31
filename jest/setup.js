jest.mock('expo-sqlite', () => require('./expo-sqlite'));
jest.mock('expo-crypto', () => ({ randomUUID: () => require('node:crypto').randomUUID() }));
