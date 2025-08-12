# Testing Guide

This directory contains comprehensive unit tests for the todo app repository layer, following the patterns from the Repository Unit Testing Guide.

## Test Structure

```
test/
├── setup/
│   └── testEnv.ts              # Test environment configuration
├── utils/
│   └── testDb.ts               # Test database utilities
├── fixtures/
│   ├── userFixtures.ts         # User test data fixtures
│   └── taskFixtures.ts         # Task test data fixtures
├── repository/
│   ├── user/
│   │   ├── helpers.ts          # User test helper functions
│   │   └── userRepository.test.ts  # User repository tests
│   └── task/
│       ├── helpers.ts          # Task test helper functions
│       └── taskRepository.test.ts  # Task repository tests
└── README.md                   # This file
```

## Running Tests

### Prerequisites

1. **Database Setup**: Ensure you have a test database running
   - Update `test/setup/testEnv.ts` with your test database connection string
   - The test database should be separate from your development database

2. **Dependencies**: Install test dependencies
   ```bash
   npm install
   ```

### Test Commands

- **Run tests in watch mode**: `npm test`
- **Run tests once**: `npm run test:run`
- **Run tests with coverage**: `npm run test:coverage`
- **Run tests in watch mode**: `npm run test:watch`

## Test Patterns

### 1. Table-Driven Tests
Tests use table-driven patterns for maintainability and readability:

```typescript
const testCases: TestCase[] = [
  { name: 'Scenario 1', input: 'value1', expected: 'result1' },
  { name: 'Scenario 2', input: 'value2', expected: 'result2' },
];

test.each(testCases)('$name', async ({ input, expected }) => {
  const result = await functionUnderTest(input);
  expect(result).toEqual(expected);
});
```

### 2. Effect.js Integration
Tests use Effect.js for functional programming patterns:

```typescript
const testRuntime = await Effect.runPromise(
  Layer.toRuntime(UserRepository.Default).pipe(Effect.scoped)
);

const result = await Runtime.runPromise(testRuntime)(
  Effect.gen(function* () {
    const repo = yield* UserRepository;
    return yield* repo.findById(id);
  })
);
```

### 3. Database Testing
Tests use real database operations for confidence:

```typescript
beforeEach(async () => {
  testDb = createTestDatabase();
  await testDb.cleanup();
});

afterAll(async () => {
  await testDb.cleanup();
});
```

## Test Coverage

The tests cover all CRUD operations for both User and Task repositories:

### User Repository
- `findById` - Find user by ID
- `findByName` - Find user by name
- `findAll` - Get all users with pagination
- `create` - Create new user
- `update` - Update existing user
- `delete` - Delete user

### Task Repository
- `findById` - Find task by ID
- `findByUserId` - Find tasks by user ID
- `findByStatus` - Find tasks by status
- `findAll` - Get all tasks with pagination
- `create` - Create new task
- `update` - Update existing task
- `delete` - Delete task

## Test Data Management

- **Factory Functions**: Use helper functions to create test data
- **Predictable Data**: Use consistent dates and IDs for reliable tests
- **Cleanup**: Automatic cleanup after each test to prevent pollution
- **Isolation**: Each test runs independently with its own data

## Best Practices

1. **Descriptive Names**: Test names clearly describe the scenario
2. **AAA Pattern**: Arrange, Act, Assert structure
3. **Error Testing**: Test both success and failure scenarios
4. **Edge Cases**: Include boundary conditions and error cases
5. **Maintainability**: Use table-driven tests for similar scenarios

## Configuration

### Environment Variables
Update `test/setup/testEnv.ts` with your test environment configuration:

```typescript
process.env.DATABASE_URL = 'postgresql://user:password@localhost:5432/test_db';
```

### Vitest Configuration
The `vitest.config.ts` file configures:
- Test environment (Node.js)
- Setup files
- Coverage reporting
- Path aliases
- Test timeouts

## Troubleshooting

### Common Issues

1. **Database Connection**: Ensure test database is accessible
2. **Prisma Client**: Verify Prisma schema is up to date
3. **Test Timeouts**: Increase timeout in vitest.config.ts if needed
4. **Environment Variables**: Check test environment setup

### Debug Mode

Run tests with verbose output:
```bash
npm run test:run -- --reporter=verbose
```

## Contributing

When adding new tests:
1. Follow the existing patterns
2. Use table-driven tests for similar scenarios
3. Include both success and failure cases
4. Add appropriate fixtures and helpers
5. Update this README if needed
