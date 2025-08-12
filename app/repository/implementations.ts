import { Effect, Layer } from 'effect';
import prisma from '../lib/prisma';
import type { DatabaseClient, Logger, AppConfig } from './interfaces';

// Prisma Database Client Implementation
export const PrismaDatabaseClient = Layer.effect(
  'DatabaseClient',
  Effect.gen(function* () {
    return {
      findUnique: <T>(model: string, where: any) =>
        Effect.tryPromise({
          try: async () => {
            const client = yield* Effect.sync(() => prisma);
            const modelClient = (client as any)[model];
            if (!modelClient?.findUnique) {
              throw new Error(`Model ${model} not found or doesn't support findUnique`);
            }
            return modelClient.findUnique({ where }) as T | null;
          },
          catch: (error) => new Error(`Database findUnique failed: ${error}`),
        }),

      findMany: <T>(model: string, options?: any) =>
        Effect.tryPromise({
          try: async () => {
            const client = yield* Effect.sync(() => prisma);
            const modelClient = (client as any)[model];
            if (!modelClient?.findMany) {
              throw new Error(`Model ${model} not found or doesn't support findMany`);
            }
            return modelClient.findMany(options) as T[];
          },
          catch: (error) => new Error(`Database findMany failed: ${error}`),
        }),

      create: <T>(model: string, data: any) =>
        Effect.tryPromise({
          try: async () => {
            const client = yield* Effect.sync(() => prisma);
            const modelClient = (client as any)[model];
            if (!modelClient?.create) {
              throw new Error(`Model ${model} not found or doesn't support create`);
            }
            return modelClient.create({ data }) as T;
          },
          catch: (error) => new Error(`Database create failed: ${error}`),
        }),

      update: <T>(model: string, where: any, data: any) =>
        Effect.tryPromise({
          try: async () => {
            const client = yield* Effect.sync(() => prisma);
            const modelClient = (client as any)[model];
            if (!modelClient?.update) {
              throw new Error(`Model ${model} not found or doesn't support update`);
            }
            return modelClient.update({ where, data }) as T;
          },
          catch: (error) => new Error(`Database update failed: ${error}`),
        }),

      delete: <T>(model: string, where: any) =>
        Effect.tryPromise({
          try: async () => {
            const client = yield* Effect.sync(() => prisma);
            const modelClient = (client as any)[model];
            if (!modelClient?.delete) {
              throw new Error(`Model ${model} not found or doesn't support delete`);
            }
            return modelClient.delete({ where }) as T;
          },
          catch: (error) => new Error(`Database delete failed: ${error}`),
        }),

      count: (model: string, where?: any) =>
        Effect.tryPromise({
          try: async () => {
            const client = yield* Effect.sync(() => prisma);
            const modelClient = (client as any)[model];
            if (!modelClient?.count) {
              throw new Error(`Model ${model} not found or doesn't support count`);
            }
            return modelClient.count({ where });
          },
          catch: (error) => new Error(`Database count failed: ${error}`),
        }),
    } satisfies DatabaseClient;
  })
);

// Console Logger Implementation
export const ConsoleLogger = Layer.effect(
  'Logger',
  Effect.gen(function* () {
    return {
      info: (message: string, context?: any) =>
        Effect.sync(() => {
          console.log(`[INFO] ${message}`, context ? JSON.stringify(context) : '');
        }),

      error: (message: string, error?: Error, context?: any) =>
        Effect.sync(() => {
          console.error(`[ERROR] ${message}`, error?.message || '', context ? JSON.stringify(context) : '');
        }),

      debug: (message: string, context?: any) =>
        Effect.sync(() => {
          console.debug(`[DEBUG] ${message}`, context ? JSON.stringify(context) : '');
        }),
    } satisfies Logger;
  })
);

// Environment Configuration Implementation
export const EnvironmentConfig = Layer.effect(
  'AppConfig',
  Effect.gen(function* () {
    return {
      databaseUrl: process.env.DATABASE_URL || 'postgresql://localhost:5432/todo_app',
      logLevel: (process.env.LOG_LEVEL as 'debug' | 'info' | 'warn' | 'error') || 'info',
      maxConnections: parseInt(process.env.MAX_CONNECTIONS || '10'),
    } satisfies AppConfig;
  })
);
