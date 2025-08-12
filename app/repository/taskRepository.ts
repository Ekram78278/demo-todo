import { Effect, Layer, Option } from 'effect';
import prisma from '../lib/prisma';

export interface Task {
  id: number;
  title: string;
  content: string;
  status: 'UNFINISHED' | 'IN_PROGRESS' | 'FINISHED';
  userId: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateTaskInput {
  title: string;
  content: string;
  userId: number;
  status?: 'UNFINISHED' | 'IN_PROGRESS' | 'FINISHED';
}

export interface UpdateTaskInput {
  title?: string;
  content?: string;
  status?: 'UNFINISHED' | 'IN_PROGRESS' | 'FINISHED';
}

export interface TaskRepository {
  readonly _: unique symbol;
  
  findById(id: number): Effect.Effect<Option.Option<Task>, Error>;
  findByUserId(userId: number): Effect.Effect<Task[], Error>;
  findByStatus(status: 'UNFINISHED' | 'IN_PROGRESS' | 'FINISHED'): Effect.Effect<Task[], Error>;
  findAll(): Effect.Effect<{ tasks: Task[]; totalCount: number }, Error>;
  create(input: CreateTaskInput): Effect.Effect<{ taskId: number }, Error>;
  update(id: number, input: UpdateTaskInput): Effect.Effect<Task, Error>;
  delete(id: number): Effect.Effect<void, Error>;
}

export const TaskRepository = Layer.effect(
  'TaskRepository',
  Effect.gen(function* () {
    const prismaClient = yield* Effect.sync(() => prisma);
    
    return {
      findById: (id: number) =>
        Effect.tryPromise({
          try: () => prismaClient.task.findUnique({ where: { id } }),
          catch: (error) => new Error(`Failed to find task by ID: ${error}`),
        }).pipe(
          Effect.map((task) => task ? Option.some(task) : Option.none())
        ),

      findByUserId: (userId: number) =>
        Effect.tryPromise({
          try: () => prismaClient.task.findMany({ 
            where: { userId },
            orderBy: { createdAt: 'desc' }
          }),
          catch: (error) => new Error(`Failed to find tasks by user ID: ${error}`),
        }),

      findByStatus: (status: 'UNFINISHED' | 'IN_PROGRESS' | 'FINISHED') =>
        Effect.tryPromise({
          try: () => prismaClient.task.findMany({ 
            where: { status },
            orderBy: { createdAt: 'desc' }
          }),
          catch: (error) => new Error(`Failed to find tasks by status: ${error}`),
        }),

      findAll: () =>
        Effect.tryPromise({
          try: async () => {
            const [tasks, totalCount] = await Promise.all([
              prismaClient.task.findMany({
                orderBy: { createdAt: 'desc' },
                include: { user: true },
              }),
              prismaClient.task.count(),
            ]);
            return { tasks, totalCount };
          },
          catch: (error) => new Error(`Failed to find all tasks: ${error}`),
        }),

      create: (input: CreateTaskInput) =>
        Effect.tryPromise({
          try: async () => {
            const task = await prismaClient.task.create({
              data: {
                title: input.title,
                content: input.content,
                userId: input.userId,
                status: input.status || 'UNFINISHED',
              },
            });
            return { taskId: task.id };
          },
          catch: (error) => new Error(`Failed to create task: ${error}`),
        }),

      update: (id: number, input: UpdateTaskInput) =>
        Effect.tryPromise({
          try: async () => {
            const task = await prismaClient.task.update({
              where: { id },
              data: input,
            });
            return task;
          },
          catch: (error) => new Error(`Failed to update task: ${error}`),
        }),

      delete: (id: number) =>
        Effect.tryPromise({
          try: () => prismaClient.task.delete({ where: { id } }),
          catch: (error) => new Error(`Failed to delete task: ${error}`),
        }).pipe(
          Effect.map(() => undefined)
        ),
    } satisfies TaskRepository;
  })
);

export const TaskRepositoryDefault = TaskRepository;
