// Database Configuration for CampusMarket
import { PrismaClient } from '@prisma/client';

// Create Prisma client instance
const globalForPrisma = globalThis;

export const prisma = globalForPrisma.prisma || new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

// Helper functions for raw queries when needed
export async function query(sql, params = []) {
  return await prisma.$queryRawUnsafe(sql, ...params);
}

export async function queryOne(sql, params = []) {
  const results = await prisma.$queryRawUnsafe(sql, ...params);
  return results[0] || null;
}

export async function queryInsert(sql, params = []) {
  const result = await prisma.$executeRawUnsafe(sql, ...params);
  return result;
}

// Graceful disconnect
export async function disconnect() {
  await prisma.$disconnect();
}

export default prisma;