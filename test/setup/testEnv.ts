/**
 * Test environment setup
 * Configure necessary environment variables
 */

process.env.NODE_ENV = 'testing';

// Database Configuration
process.env.DATABASE_URL = 'postgresql://test_user:test_password@localhost:5432/todo_test_db';

// App Configuration
process.env.PORT = '3000';
process.env.APP_BASE_URL = 'http://localhost:3000';
