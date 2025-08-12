import { Effect } from 'effect';

// Database interface for abstraction
export interface DatabaseClient {
  readonly _: unique symbol;
  
  findUnique<T>(model: string, where: any): Effect.Effect<T | null, Error>;
  findMany<T>(model: string, options?: any): Effect.Effect<T[], Error>;
  create<T>(model: string, data: any): Effect.Effect<T, Error>;
  update<T>(model: string, where: any, data: any): Effect.Effect<T, Error>;
  delete<T>(model: string, where: any): Effect.Effect<T, Error>;
  count(model: string, where?: any): Effect.Effect<number, Error>;
}

// Logger interface for cross-cutting concerns
export interface Logger {
  readonly _: unique symbol;
  
  info(message: string, context?: any): Effect.Effect<void, never>;
  error(message: string, error?: Error, context?: any): Effect.Effect<void, never>;
  debug(message: string, context?: any): Effect.Effect<void, never>;
}

// Configuration interface
export interface AppConfig {
  readonly _: unique symbol;
  
  readonly databaseUrl: string;
  readonly logLevel: 'debug' | 'info' | 'warn' | 'error';
  readonly maxConnections: number;
}
