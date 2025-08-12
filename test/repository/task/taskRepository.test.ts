import { Effect, Layer, Option, Runtime } from 'effect';
import { describe, expect, test, beforeEach, afterAll } from 'vitest';
import { TaskRepository } from '../../../app/repository/taskRepository';
import { type Task } from '../../../app/repository/taskRepository';
import { TEST_TASK_UNFINISHED, TEST_TASK_IN_PROGRESS, TEST_TASK_FINISHED, TEST_TASK_SECOND_USER } from '../../fixtures/taskFixtures';
import { createTestDatabase } from '../../utils/testDb';
import { createExpectedTask, createCreateTaskInput, createUpdateTaskInput } from './helpers';

describe('TaskRepository', () => {
  let testDb: ReturnType<typeof createTestDatabase>;
  let testRuntime: Runtime.Runtime<TaskRepository>;

  beforeEach(async () => {
    testDb = createTestDatabase();
    await testDb.cleanup();

    // Create test runtime with repository layer
    testRuntime = await Effect.runPromise(
      Layer.toRuntime(TaskRepository.Default).pipe(Effect.scoped),
    );
  });

  afterAll(async () => {
    await testDb.cleanup();
  });

  describe('findById', () => {
    type FindByIdTestCase = {
      name: string;
      setup: () => Promise<void>;
      taskId: number;
      expected: {
        isNone: boolean;
        task?: Task;
      };
    };

    const testCases: FindByIdTestCase[] = [
      {
        name: '存在するタスクをIDで取得できる',
        setup: async () => {
          const user = await testDb.createTestUser({ id: 1, name: 'Test User' });
          await testDb.createTestTask(user.id, TEST_TASK_UNFINISHED);
        },
        taskId: TEST_TASK_UNFINISHED.id,
        expected: {
          isNone: false,
          task: createExpectedTask(TEST_TASK_UNFINISHED),
        },
      },
      {
        name: '存在しないタスクIDの場合はOption.none()を返す',
        setup: async () => {
          // No setup - task doesn't exist
        },
        taskId: 999,
        expected: {
          isNone: true,
        },
      },
    ];

    test.each(testCases)('$name', async ({ setup, taskId, expected }) => {
      // Setup
      await setup();

      // Execute
      const result = await Runtime.runPromise(testRuntime)(
        Effect.gen(function* () {
          const repo = yield* TaskRepository;
          return yield* repo.findById(taskId);
        }),
      );

      // Assert
      if (expected.isNone) {
        expect(Option.isNone(result)).toBe(true);
      } else {
        expect(Option.isSome(result)).toBe(true);
        if (Option.isSome(result)) {
          expect(result.value).toEqual(expected.task);
        }
      }
    });
  });

  describe('findByUserId', () => {
    type FindByUserIdTestCase = {
      name: string;
      setup: () => Promise<void>;
      userId: number;
      expected: {
        tasks: Task[];
        count: number;
      };
    };

    const testCases: FindByUserIdTestCase[] = [
      {
        name: '特定のユーザーのタスクを取得できる',
        setup: async () => {
          const user = await testDb.createTestUser({ id: 1, name: 'Test User' });
          await testDb.createTestTask(user.id, TEST_TASK_UNFINISHED);
          await testDb.createTestTask(user.id, TEST_TASK_IN_PROGRESS);
        },
        userId: 1,
        expected: {
          tasks: [
            createExpectedTask(TEST_TASK_UNFINISHED),
            createExpectedTask(TEST_TASK_IN_PROGRESS),
          ],
          count: 2,
        },
      },
      {
        name: 'ユーザーにタスクが存在しない場合は空配列を返す',
        setup: async () => {
          // No setup - no tasks exist for user
        },
        userId: 999,
        expected: {
          tasks: [],
          count: 0,
        },
      },
    ];

    test.each(testCases)('$name', async ({ setup, userId, expected }) => {
      // Setup
      await setup();

      // Execute
      const result = await Runtime.runPromise(testRuntime)(
        Effect.gen(function* () {
          const repo = yield* TaskRepository;
          return yield* repo.findByUserId(userId);
        }),
      );

      // Assert
      expect(result).toHaveLength(expected.count);
      expect(result).toEqual(expected.tasks);
    });
  });

  describe('findByStatus', () => {
    type FindByStatusTestCase = {
      name: string;
      setup: () => Promise<void>;
      status: 'UNFINISHED' | 'IN_PROGRESS' | 'FINISHED';
      expected: {
        tasks: Task[];
        count: number;
      };
    };

    const testCases: FindByStatusTestCase[] = [
      {
        name: '特定のステータスのタスクを取得できる',
        setup: async () => {
          const user = await testDb.createTestUser({ id: 1, name: 'Test User' });
          await testDb.createTestTask(user.id, TEST_TASK_UNFINISHED);
          await testDb.createTestTask(user.id, { ...TEST_TASK_UNFINISHED, id: 2, title: 'Another Unfinished Task' });
        },
        status: 'UNFINISHED',
        expected: {
          tasks: [
            createExpectedTask(TEST_TASK_UNFINISHED),
            createExpectedTask({ ...TEST_TASK_UNFINISHED, id: 2, title: 'Another Unfinished Task' }),
          ],
          count: 2,
        },
      },
      {
        name: '指定したステータスのタスクが存在しない場合は空配列を返す',
        setup: async () => {
          // No setup - no tasks with specified status
        },
        status: 'FINISHED',
        expected: {
          tasks: [],
          count: 0,
        },
      },
    ];

    test.each(testCases)('$name', async ({ setup, status, expected }) => {
      // Setup
      await setup();

      // Execute
      const result = await Runtime.runPromise(testRuntime)(
        Effect.gen(function* () {
          const repo = yield* TaskRepository;
          return yield* repo.findByStatus(status);
        }),
      );

      // Assert
      expect(result).toHaveLength(expected.count);
      expect(result).toEqual(expected.tasks);
    });
  });

  describe('findAll', () => {
    type FindAllTestCase = {
      name: string;
      setup: () => Promise<void>;
      expected: {
        tasks: Task[];
        totalCount: number;
      };
    };

    const testCases: FindAllTestCase[] = [
      {
        name: '全てのタスクを取得できる',
        setup: async () => {
          const user1 = await testDb.createTestUser({ id: 1, name: 'Test User 1' });
          const user2 = await testDb.createTestUser({ id: 2, name: 'Test User 2' });
          await testDb.createTestTask(user1.id, TEST_TASK_UNFINISHED);
          await testDb.createTestTask(user2.id, TEST_TASK_SECOND_USER);
        },
        expected: {
          tasks: [
            createExpectedTask(TEST_TASK_UNFINISHED),
            createExpectedTask(TEST_TASK_SECOND_USER),
          ],
          totalCount: 2,
        },
      },
      {
        name: 'タスクが存在しない場合は空配列を返す',
        setup: async () => {
          // No setup - no tasks exist
        },
        expected: {
          tasks: [],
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
          const repo = yield* TaskRepository;
          return yield* repo.findAll();
        }),
      );

      // Assert
      expect(result.tasks).toHaveLength(expected.totalCount);
      expect(result.totalCount).toBe(expected.totalCount);
      expect(result.tasks).toEqual(expected.tasks);
    });
  });

  describe('create', () => {
    type CreateTestCase = {
      name: string;
      setup: () => Promise<void>;
      input: { title: string; content: string; userId: number; status?: 'UNFINISHED' | 'IN_PROGRESS' | 'FINISHED' };
      expected: {
        success: boolean;
        taskId?: number;
        error?: string;
      };
    };

    const testCases: CreateTestCase[] = [
      {
        name: '新しいタスクを作成できる',
        setup: async () => {
          await testDb.createTestUser({ id: 1, name: 'Test User' });
        },
        input: createCreateTaskInput(),
        expected: {
          success: true,
        },
      },
      {
        name: '存在しないユーザーIDでタスクを作成しようとするとエラーになる',
        setup: async () => {
          // No setup - user doesn't exist
        },
        input: createCreateTaskInput({ userId: 999 }),
        expected: {
          success: false,
          error: 'Failed to create task',
        },
      },
    ];

    test.each(testCases)('$name', async ({ setup, input, expected }) => {
      // Setup
      await setup();

      // Execute
      const result = await Runtime.runPromise(testRuntime)(
        Effect.gen(function* () {
          const repo = yield* TaskRepository;
          return yield* repo.create(input);
        }),
      ).catch((error) => error);

      // Assert
      if (expected.success) {
        expect(result).toHaveProperty('taskId');
        expect(typeof result.taskId).toBe('number');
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
      taskId: number;
      updates: { title?: string; content?: string; status?: 'UNFINISHED' | 'IN_PROGRESS' | 'FINISHED' };
      expected: {
        success: boolean;
        updatedTask?: Task;
        error?: string;
      };
    };

    const testCases: UpdateTestCase[] = [
      {
        name: '既存のタスクを更新できる',
        setup: async () => {
          const user = await testDb.createTestUser({ id: 1, name: 'Test User' });
          await testDb.createTestTask(user.id, TEST_TASK_UNFINISHED);
        },
        taskId: TEST_TASK_UNFINISHED.id,
        updates: createUpdateTaskInput(),
        expected: {
          success: true,
          updatedTask: createExpectedTask({
            ...TEST_TASK_UNFINISHED,
            title: 'Updated Task Title',
            content: 'Updated task content',
            status: 'IN_PROGRESS',
          }),
        },
      },
      {
        name: '存在しないタスクの更新はエラーになる',
        setup: async () => {
          // No setup - task doesn't exist
        },
        taskId: 999,
        updates: createUpdateTaskInput(),
        expected: {
          success: false,
          error: 'Failed to update task',
        },
      },
    ];

    test.each(testCases)('$name', async ({ setup, taskId, updates, expected }) => {
      // Setup
      await setup();

      // Execute
      const result = await Runtime.runPromise(testRuntime)(
        Effect.gen(function* () {
          const repo = yield* TaskRepository;
          return yield* repo.update(taskId, updates);
        }),
      ).catch((error) => error);

      // Assert
      if (expected.success) {
        expect(result).toHaveProperty('id', taskId);
        if (updates.title) expect(result).toHaveProperty('title', updates.title);
        if (updates.content) expect(result).toHaveProperty('content', updates.content);
        if (updates.status) expect(result).toHaveProperty('status', updates.status);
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
      taskId: number;
      expected: {
        success: boolean;
        error?: string;
      };
    };

    const testCases: DeleteTestCase[] = [
      {
        name: '既存のタスクを削除できる',
        setup: async () => {
          const user = await testDb.createTestUser({ id: 1, name: 'Test User' });
          await testDb.createTestTask(user.id, TEST_TASK_UNFINISHED);
        },
        taskId: TEST_TASK_UNFINISHED.id,
        expected: {
          success: true,
        },
      },
      {
        name: '存在しないタスクの削除はエラーになる',
        setup: async () => {
          // No setup - task doesn't exist
        },
        taskId: 999,
        expected: {
          success: false,
          error: 'Failed to delete task',
        },
      },
    ];

    test.each(testCases)('$name', async ({ setup, taskId, expected }) => {
      // Setup
      await setup();

      // Execute
      const result = await Runtime.runPromise(testRuntime)(
        Effect.gen(function* () {
          const repo = yield* TaskRepository;
          return yield* repo.delete(taskId);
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
