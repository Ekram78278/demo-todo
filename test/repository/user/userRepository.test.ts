import { Effect, Layer, Option, Runtime } from 'effect';
import { describe, expect, test, beforeEach, afterAll } from 'vitest';
import { UserRepository } from '../../../app/repository/userRepository';
import { type User } from '../../../app/repository/userRepository';
import { TEST_USER_ACTIVE, TEST_USER_SECOND, TEST_USER_EMPTY } from '../../fixtures/userFixtures';
import { createTestDatabase } from '../../utils/testDb';
import { createExpectedUser, createCreateUserInput, createUpdateUserInput } from './helpers';

describe('UserRepository', () => {
  let testDb: ReturnType<typeof createTestDatabase>;
  let testRuntime: Runtime.Runtime<UserRepository>;

  beforeEach(async () => {
    testDb = createTestDatabase();
    await testDb.cleanup();

    // Create test runtime with repository layer
    testRuntime = await Effect.runPromise(
      Layer.toRuntime(UserRepository.Default).pipe(Effect.scoped),
    );
  });

  afterAll(async () => {
    await testDb.cleanup();
  });

  describe('findById', () => {
    type FindByIdTestCase = {
      name: string;
      setup: () => Promise<void>;
      userId: number;
      expected: {
        isNone: boolean;
        user?: User;
      };
    };

    const testCases: FindByIdTestCase[] = [
      {
        name: '存在するユーザーをIDで取得できる',
        setup: async () => {
          await testDb.createTestUser(TEST_USER_ACTIVE);
        },
        userId: TEST_USER_ACTIVE.id,
        expected: {
          isNone: false,
          user: createExpectedUser(TEST_USER_ACTIVE),
        },
      },
      {
        name: '存在しないユーザーIDの場合はOption.none()を返す',
        setup: async () => {
          // No setup - user doesn't exist
        },
        userId: 999,
        expected: {
          isNone: true,
        },
      },
    ];

    test.each(testCases)('$name', async ({ setup, userId, expected }) => {
      // Setup
      await setup();

      // Execute
      const result = await Runtime.runPromise(testRuntime)(
        Effect.gen(function* () {
          const repo = yield* UserRepository;
          return yield* repo.findById(userId);
        }),
      );

      // Assert
      if (expected.isNone) {
        expect(Option.isNone(result)).toBe(true);
      } else {
        expect(Option.isSome(result)).toBe(true);
        if (Option.isSome(result)) {
          expect(result.value).toEqual(expected.user);
        }
      }
    });
  });

  describe('findByName', () => {
    type FindByNameTestCase = {
      name: string;
      setup: () => Promise<void>;
      userName: string;
      expected: {
        isNone: boolean;
        user?: User;
      };
    };

    const testCases: FindByNameTestCase[] = [
      {
        name: '存在するユーザーを名前で取得できる',
        setup: async () => {
          await testDb.createTestUser(TEST_USER_ACTIVE);
        },
        userName: TEST_USER_ACTIVE.name,
        expected: {
          isNone: false,
          user: createExpectedUser(TEST_USER_ACTIVE),
        },
      },
      {
        name: '存在しないユーザー名の場合はOption.none()を返す',
        setup: async () => {
          // No setup - user doesn't exist
        },
        userName: 'NonExistentUser',
        expected: {
          isNone: true,
        },
      },
    ];

    test.each(testCases)('$name', async ({ setup, userName, expected }) => {
      // Setup
      await setup();

      // Execute
      const result = await Runtime.runPromise(testRuntime)(
        Effect.gen(function* () {
          const repo = yield* UserRepository;
          return yield* repo.findByName(userName);
        }),
      );

      // Assert
      if (expected.isNone) {
        expect(Option.isNone(result)).toBe(true);
      } else {
        expect(Option.isSome(result)).toBe(true);
        if (Option.isSome(result)) {
          expect(result.value).toEqual(expected.user);
        }
      }
    });
  });

  describe('findAll', () => {
    type FindAllTestCase = {
      name: string;
      setup: () => Promise<void>;
      expected: {
        users: User[];
        totalCount: number;
      };
    };

    const testCases: FindAllTestCase[] = [
      {
        name: '全てのユーザーを取得できる',
        setup: async () => {
          await testDb.createTestUser(TEST_USER_ACTIVE);
          await testDb.createTestUser(TEST_USER_SECOND);
        },
        expected: {
          users: [
            createExpectedUser(TEST_USER_ACTIVE),
            createExpectedUser(TEST_USER_SECOND),
          ],
          totalCount: 2,
        },
      },
      {
        name: 'ユーザーが存在しない場合は空配列を返す',
        setup: async () => {
          // No setup - no users exist
        },
        expected: {
          users: [],
          totalCount: 0,
        },
      },
    ];

    test.each(testCases)('$name', async ({ setup, expected }) => {
      // Setup
      await setup();

      // Execute
      const result = await Runtime.runPromise(testRuntime)(
        Effect.gen(function* () {
          const repo = yield* UserRepository;
          return yield* repo.findAll();
        }),
      );

      // Assert
      expect(result.users).toHaveLength(expected.totalCount);
      expect(result.totalCount).toBe(expected.totalCount);
      expect(result.users).toEqual(expected.users);
    });
  });

  describe('create', () => {
    type CreateTestCase = {
      name: string;
      setup: () => Promise<void>;
      input: { name: string };
      expected: {
        success: boolean;
        userId?: number;
        error?: string;
      };
    };

    const testCases: CreateTestCase[] = [
      {
        name: '新しいユーザーを作成できる',
        setup: async () => {
          // No setup needed for creation
        },
        input: createCreateUserInput(),
        expected: {
          success: true,
        },
      },
      {
        name: '重複する名前で作成しようとするとエラーになる',
        setup: async () => {
          await testDb.createTestUser(TEST_USER_ACTIVE);
        },
        input: createCreateUserInput({ name: TEST_USER_ACTIVE.name }),
        expected: {
          success: false,
          error: 'Failed to create user',
        },
      },
    ];

    test.each(testCases)('$name', async ({ setup, input, expected }) => {
      // Setup
      await setup();

      // Execute
      const result = await Runtime.runPromise(testRuntime)(
        Effect.gen(function* () {
          const repo = yield* UserRepository;
          return yield* repo.create(input);
        }),
      ).catch((error) => error);

      // Assert
      if (expected.success) {
        expect(result).toHaveProperty('userId');
        expect(typeof result.userId).toBe('number');
      } else {
        expect(result).toBeInstanceOf(Error);
        if (expected.error) {
          expect(result.message).toContain(expected.error);
        }
      }
    });
  });

  describe('update', () => {
    type UpdateTestCase = {
      name: string;
      setup: () => Promise<void>;
      userId: number;
      updates: { name?: string };
      expected: {
        success: boolean;
        updatedUser?: User;
        error?: string;
      };
    };

    const testCases: UpdateTestCase[] = [
      {
        name: '既存のユーザーを更新できる',
        setup: async () => {
          await testDb.createTestUser(TEST_USER_ACTIVE);
        },
        userId: TEST_USER_ACTIVE.id,
        updates: createUpdateUserInput(),
        expected: {
          success: true,
          updatedUser: createExpectedUser({
            ...TEST_USER_ACTIVE,
            name: 'Updated User Name',
          }),
        },
      },
      {
        name: '存在しないユーザーの更新はエラーになる',
        setup: async () => {
          // No setup - user doesn't exist
        },
        userId: 999,
        updates: createUpdateUserInput(),
        expected: {
          success: false,
          error: 'Failed to update user',
        },
      },
    ];

    test.each(testCases)('$name', async ({ setup, userId, updates, expected }) => {
      // Setup
      await setup();

      // Execute
      const result = await Runtime.runPromise(testRuntime)(
        Effect.gen(function* () {
          const repo = yield* UserRepository;
          return yield* repo.update(userId, updates);
        }),
      ).catch((error) => error);

      // Assert
      if (expected.success) {
        expect(result).toHaveProperty('id', userId);
        expect(result).toHaveProperty('name', updates.name);
      } else {
        expect(result).toBeInstanceOf(Error);
        if (expected.error) {
          expect(result.message).toContain(expected.error);
        }
      }
    });
  });

  describe('delete', () => {
    type DeleteTestCase = {
      name: string;
      setup: () => Promise<void>;
      userId: number;
      expected: {
        success: boolean;
        error?: string;
      };
    };

    const testCases: DeleteTestCase[] = [
      {
        name: '既存のユーザーを削除できる',
        setup: async () => {
          await testDb.createTestUser(TEST_USER_ACTIVE);
        },
        userId: TEST_USER_ACTIVE.id,
        expected: {
          success: true,
        },
      },
      {
        name: '存在しないユーザーの削除はエラーになる',
        setup: async () => {
          // No setup - user doesn't exist
        },
        userId: 999,
        expected: {
          success: false,
          error: 'Failed to delete user',
        },
      },
    ];

    test.each(testCases)('$name', async ({ setup, userId, expected }) => {
      // Setup
      await setup();

      // Execute
      const result = await Runtime.runPromise(testRuntime)(
        Effect.gen(function* () {
          const repo = yield* UserRepository;
          return yield* repo.delete(userId);
        }),
      ).catch((error) => error);

      // Assert
      if (expected.success) {
        expect(result).toBeUndefined(); // Delete returns void
      } else {
        expect(result).toBeInstanceOf(Error);
        if (expected.error) {
          expect(result.message).toContain(expected.error);
        }
      }
    });
  });
});
