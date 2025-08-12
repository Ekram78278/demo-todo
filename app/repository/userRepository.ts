import { Effect, Layer, Option } from 'effect';
import prisma from '../lib/prisma';

export interface User {
  id: number;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserInput {
  name: string;
}

export interface UpdateUserInput {
  name?: string;
}

export interface UserRepository {
  readonly _: unique symbol;
  
  findById(id: number): Effect.Effect<Option.Option<User>, Error>;
  findByName(name: string): Effect.Effect<Option.Option<User>, Error>;
  findAll(): Effect.Effect<{ users: User[]; totalCount: number }, Error>;
  create(input: CreateUserInput): Effect.Effect<{ userId: number }, Error>;
  update(id: number, input: UpdateUserInput): Effect.Effect<User, Error>;
  delete(id: number): Effect.Effect<void, Error>;
}

// Create the repository layer
const UserRepositoryLayer = Layer.effect(
  'UserRepository',
  Effect.gen(function* () {
    const prismaClient = yield* Effect.sync(() => prisma);
    
    return {
      findById: (id: number) =>
        Effect.tryPromise({
          try: () => prismaClient.user.findUnique({ where: { id } }),
          catch: (error) => new Error(`Failed to find user by ID: ${error}`),
        }).pipe(
          Effect.map((user) => user ? Option.some(user) : Option.none())
        ),

      findByName: (name: string) =>
        Effect.tryPromise({
          try: () => prismaClient.user.findUnique({ where: { name } }),
          catch: (error) => new Error(`Failed to find user by name: ${error}`),
        }).pipe(
          Effect.map((user) => user ? Option.some(user) : Option.none())
        ),

      findAll: () =>
        Effect.tryPromise({
          try: async () => {
            const [users, totalCount] = await Promise.all([
              prismaClient.user.findMany({
                orderBy: { createdAt: 'desc' },
              }),
              prismaClient.user.count(),
            ]);
            return { users, totalCount };
          },
          catch: (error) => new Error(`Failed to find all users: ${error}`),
        }),

      create: (input: CreateUserInput) =>
        Effect.tryPromise({
          try: async () => {
            const user = await prismaClient.user.create({
              data: input,
            });
            return { userId: user.id };
          },
          catch: (error) => new Error(`Failed to create user: ${error}`),
        }),

      update: (id: number, input: UpdateUserInput) =>
        Effect.tryPromise({
          try: async () => {
            const user = await prismaClient.user.update({
              where: { id },
              data: input,
            });
            return user;
          },
          catch: (error) => new Error(`Failed to update user: ${error}`),
        }),

      delete: (id: number) =>
        Effect.tryPromise({
          try: () => prismaClient.user.delete({ where: { id } }),
          catch: (error) => new Error(`Failed to delete user: ${error}`),
        }).pipe(
          Effect.map(() => undefined)
        ),
    } satisfies UserRepository;
  })
);

// Export the Default implementation as shown in the guide
export const UserRepository = Object.assign(UserRepositoryLayer, {
  Default: UserRepositoryLayer
});
