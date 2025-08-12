export type TaskFixture = {
  id: number;
  title: string;
  content: string;
  status: 'UNFINISHED' | 'IN_PROGRESS' | 'FINISHED';
  userId: number;
  createdAt: Date;
  updatedAt: Date;
};

// Test data constants
export const TEST_TASK_UNFINISHED: TaskFixture = {
  id: 1,
  title: 'Unfinished Test Task',
  content: 'This is an unfinished test task',
  status: 'UNFINISHED',
  userId: 1,
  createdAt: new Date('2024-01-01T00:00:00.000Z'),
  updatedAt: new Date('2024-01-01T00:00:00.000Z'),
};

export const TEST_TASK_IN_PROGRESS: TaskFixture = {
  id: 2,
  title: 'In Progress Test Task',
  content: 'This is a task in progress',
  status: 'IN_PROGRESS',
  userId: 1,
  createdAt: new Date('2024-01-01T00:00:00.000Z'),
  updatedAt: new Date('2024-01-01T00:00:00.000Z'),
};

export const TEST_TASK_FINISHED: TaskFixture = {
  id: 3,
  title: 'Finished Test Task',
  content: 'This is a completed task',
  status: 'FINISHED',
  userId: 1,
  createdAt: new Date('2024-01-01T00:00:00.000Z'),
  updatedAt: new Date('2024-01-01T00:00:00.000Z'),
};

export const TEST_TASK_SECOND_USER: TaskFixture = {
  id: 4,
  title: 'Second User Task',
  content: 'This task belongs to the second user',
  status: 'UNFINISHED',
  userId: 2,
  createdAt: new Date('2024-01-01T00:00:00.000Z'),
  updatedAt: new Date('2024-01-01T00:00:00.000Z'),
};
