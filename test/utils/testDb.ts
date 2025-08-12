import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

const TEST_PREFIX = 'test_';

export function createTestDatabase() {
  const prisma = new PrismaClient({
    datasources: {
      db: {
        url: process.env.DATABASE_URL,
      },
    },
  });

  return {
    prisma,
    
    // Cleanup all test data
    cleanup: async () => {
      await prisma.$transaction([
        // Delete in reverse dependency order
        prisma.task.deleteMany({
          where: { title: { startsWith: TEST_PREFIX } },
        }),
        prisma.user.deleteMany({
          where: { name: { startsWith: TEST_PREFIX } },
        }),
      ]);
    },

    // Create test user with predictable data
    createTestUser: async (data?: Partial<UserFixture>) => {
      return prisma.user.create({
        data: {
          name: `${TEST_PREFIX}${data?.name || 'Test User'}`,
          createdAt: new Date('2024-01-01T00:00:00.000Z'),
          updatedAt: new Date('2024-01-01T00:00:00.000Z'),
          ...data,
        },
      });
    },

    // Create test task with predictable data
    createTestTask: async (userId: number, data?: Partial<TaskFixture>) => {
      return prisma.task.create({
        data: {
          title: `${TEST_PREFIX}${data?.title || 'Test Task'}`,
          content: data?.content || 'Test task content',
          status: data?.status || 'UNFINISHED',
          userId: userId,
          createdAt: new Date('2024-01-01T00:00:00.000Z'),
          updatedAt: new Date('2024-01-01T00:00:00.000Z'),
          ...data,
        },
      });
    },
  };
}

export type UserFixture = {
  id: number;
  name: string;
  createdAt: Date;
  updatedAt: Date;
};

export type TaskFixture = {
  id: number;
  title: string;
  content: string;
  status: 'UNFINISHED' | 'IN_PROGRESS' | 'FINISHED';
  userId: number;
  createdAt: Date;
  updatedAt: Date;
};
