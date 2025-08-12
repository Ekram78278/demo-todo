import type { Task } from '../../../app/repository/taskRepository';
import type { TaskFixture } from '../../fixtures/taskFixtures';

// Create expected domain entity from fixture data
export const createExpectedTask = (task: TaskFixture): Task => {
  return {
    id: task.id,
    title: task.title,
    content: task.content,
    status: task.status,
    userId: task.userId,
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
  };
};

// Create Prisma task data for testing
export const createPrismaTask = (
  overrides: Partial<Task> = {},
): Task => {
  const defaultTask: Task = {
    id: 1,
    title: 'Test Task',
    content: 'Test task content',
    status: 'UNFINISHED',
    userId: 1,
    createdAt: new Date('2024-01-01T00:00:00.000Z'),
    updatedAt: new Date('2024-01-01T00:00:00.000Z'),
  };

  return { ...defaultTask, ...overrides };
};

// Create input data for task creation
export const createCreateTaskInput = (
  overrides: Partial<{ title: string; content: string; userId: number; status?: 'UNFINISHED' | 'IN_PROGRESS' | 'FINISHED' }> = {},
) => {
  return {
    title: 'Test Task',
    content: 'Test task content',
    userId: 1,
    status: 'UNFINISHED' as const,
    ...overrides,
  };
};

// Create input data for task updates
export const createUpdateTaskInput = (
  overrides: Partial<{ title?: string; content?: string; status?: 'UNFINISHED' | 'IN_PROGRESS' | 'FINISHED' }> = {},
) => {
  return {
    title: 'Updated Task Title',
    content: 'Updated task content',
    status: 'IN_PROGRESS' as const,
    ...overrides,
  };
};
