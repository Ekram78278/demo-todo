export type UserFixture = {
  id: number;
  name: string;
  createdAt: Date;
  updatedAt: Date;
};

// Test data constants
export const TEST_USER_ACTIVE: UserFixture = {
  id: 1,
  name: 'Active Test User',
  createdAt: new Date('2024-01-01T00:00:00.000Z'),
  updatedAt: new Date('2024-01-01T00:00:00.000Z'),
};

export const TEST_USER_SECOND: UserFixture = {
  id: 2,
  name: 'Second Test User',
  createdAt: new Date('2024-01-01T00:00:00.000Z'),
  updatedAt: new Date('2024-01-01T00:00:00.000Z'),
};

export const TEST_USER_EMPTY: UserFixture = {
  id: 3,
  name: 'Empty Test User',
  createdAt: new Date('2024-01-01T00:00:00.000Z'),
  updatedAt: new Date('2024-01-01T00:00:00.000Z'),
};
