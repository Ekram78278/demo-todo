import type { User } from '../../../app/repository/userRepository';
import type { UserFixture } from '../../fixtures/userFixtures';

// Create expected domain entity from fixture data
export const createExpectedUser = (user: UserFixture): User => {
  return {
    id: user.id,
    name: user.name,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
};

// Create Prisma user data for testing
export const createPrismaUser = (
  overrides: Partial<User> = {},
): User => {
  const defaultUser: User = {
    id: 1,
    name: 'Test User',
    createdAt: new Date('2024-01-01T00:00:00.000Z'),
    updatedAt: new Date('2024-01-01T00:00:00.000Z'),
  };

  return { ...defaultUser, ...overrides };
};

// Create input data for user creation
export const createCreateUserInput = (
  overrides: Partial<{ name: string }> = {},
) => {
  return {
    name: 'Test User',
    ...overrides,
  };
};

// Create input data for user updates
export const createUpdateUserInput = (
  overrides: Partial<{ name?: string }> = {},
) => {
  return {
    name: 'Updated User Name',
    ...overrides,
  };
};
