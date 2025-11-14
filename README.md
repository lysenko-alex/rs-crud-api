# CRUD API

A simple CRUD API implementation using TypeScript, Node.js, and an in-memory database. Built with clean architecture principles, dependency injection, and comprehensive error handling.

## Features

- Full CRUD operations for users
- In-memory database with cluster synchronization
- TypeScript with strict type checking
- Comprehensive error handling (400, 404, 500)
- Request validation and sanitization
- Horizontal scaling with Cluster API (optional)
- Load balancing strategies (round-robin, random)
- Dependency injection for testability
- Clean architecture with separation of concerns
- Comprehensive test suite (integration + unit tests)

## Prerequisites

- Node.js 24.x.x (24.10.0 or higher)
- npm, yarn, or pnpm

## Installation

1. Clone the repository

2. Install dependencies:

```bash
npm install
# or
pnpm install
```

3. Create a `.env` file based on `.env.example`:

```bash
cp .env.example .env
```

The `.env` file is already created with default values. You can modify it as needed.

## Configuration

The application uses environment variables for configuration. All variables are optional and have sensible defaults.

### Server Configuration

- `PORT` - Server port (default: 4000)
- `REQUEST_TIMEOUT` - Request timeout in milliseconds (default: 30000)
- `GRACEFUL_SHUTDOWN_TIMEOUT` - Graceful shutdown timeout in milliseconds (default: 10000)

### Cluster Configuration

- `CLUSTER_MODE` - Enable cluster mode (default: false)
- `LOAD_BALANCER_STRATEGY` - Load balancer strategy: `round-robin` or `random` (default: round-robin)

### Validation Rules (Optional)

All validation rules have defaults and are rarely needed to be changed:

- `USERNAME_MIN_LENGTH` - Minimum username length (default: 1)
- `USERNAME_MAX_LENGTH` - Maximum username length (default: 100)
- `AGE_MIN` - Minimum age (default: 0)
- `AGE_MAX` - Maximum age (default: 150)
- `HOBBIES_MIN_LENGTH` - Minimum hobbies array length (default: 0)
- `HOBBIES_MAX_LENGTH` - Maximum hobbies array length (default: 50)
- `HOBBY_MAX_LENGTH` - Maximum length of each hobby string (default: 100)
- `REQUEST_BODY_MAX_SIZE` - Maximum request body size in bytes (default: 10240 = 10KB)

## Usage

### Development Mode

Run the server in development mode with auto-reload:

```bash
npm run start:dev
# or
pnpm start:dev
```

The server will start on `http://localhost:4000` (or the port specified in `.env`).

### Production Mode

Build and run the production bundle:

```bash
npm run start:prod
# or
pnpm start:prod
```

This will:
1. Build the TypeScript code to JavaScript
2. Start the production server

### Cluster Mode (Horizontal Scaling)

Run multiple worker instances with load balancing:

```bash
npm run start:multi
# or
pnpm start:multi
```

This will:
- Start a load balancer on `PORT` (default: 4000)
- Start worker processes on `PORT + 1`, `PORT + 2`, etc. (one less than available CPU cores)
- Distribute requests using the configured load balancer strategy (default: round-robin)
- Maintain consistent database state across all workers via IPC synchronization

**Example:** If you have 4 CPU cores and `PORT=4000`:
- Load balancer: `localhost:4000`
- Worker 1: `localhost:4001`
- Worker 2: `localhost:4002`
- Worker 3: `localhost:4003`

## API Endpoints

All endpoints are prefixed with `/api/users`.

### GET `/api/users`

Get all users.

**Response:** 200 OK
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "username": "John Doe",
    "age": 30,
    "hobbies": ["reading", "coding"]
  }
]
```

### GET `/api/users/{userId}`

Get a user by ID.

**Response:**
- **200 OK** - User found
  ```json
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "username": "John Doe",
    "age": 30,
    "hobbies": ["reading", "coding"]
  }
  ```
- **400 Bad Request** - Invalid UUID
  ```json
  {
    "message": "Invalid userId. Must be a valid UUID.",
    "errors": {}
  }
  ```
- **404 Not Found** - User not found
  ```json
  {
    "message": "User not found.",
    "errors": {}
  }
  ```

### POST `/api/users`

Create a new user.

**Request Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "username": "John Doe",
  "age": 30,
  "hobbies": ["reading", "coding"]
}
```

**Response:**
- **201 Created** - User created
  ```json
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "username": "John Doe",
    "age": 30,
    "hobbies": ["reading", "coding"]
  }
  ```
- **400 Bad Request** - Missing or invalid fields
  ```json
  {
    "message": "Validation failed",
    "errors": {
      "username": "Field is required.",
      "age": "Must be a number."
    }
  }
  ```

### PUT `/api/users/{userId}`

Update an existing user.

**Request Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "username": "Jane Doe",
  "age": 25,
  "hobbies": ["swimming"]
}
```

**Response:**
- **200 OK** - User updated
  ```json
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "username": "Jane Doe",
    "age": 25,
    "hobbies": ["swimming"]
  }
  ```
- **400 Bad Request** - Invalid UUID or missing fields
- **404 Not Found** - User not found

### DELETE `/api/users/{userId}`

Delete a user.

**Response:**
- **204 No Content** - User deleted (no body)
- **400 Bad Request** - Invalid UUID
- **404 Not Found** - User not found

### Error Responses

All error responses follow this format:

```json
{
  "message": "Error message",
  "errors": {
    "field": "Field-specific error message"
  }
}
```

## Testing

Run the test suite:

```bash
npm test
# or
pnpm test
```

Run tests in watch mode:

```bash
npm run test:watch
# or
pnpm test:watch
```

The test suite includes:
- Integration tests for all API endpoints
- Unit tests for services and repositories
- Edge case testing
- Error handling validation

## Scripts

- `npm run start:dev` - Start development server with auto-reload (tsx watch)
- `npm run start:prod` - Build and start production server
- `npm run start:multi` - Start cluster mode with load balancing
- `npm run build` - Build production bundle (Vite)
- `npm test` - Run tests (Vitest)
- `npm run test:watch` - Run tests in watch mode
- `npm run lint` - Check code with Biome
- `npm run lint:fix` - Fix linting issues automatically
- `npm run format` - Format code with Biome
- `npm run type-check` - Type check without building

## Project Structure

The project follows clean architecture principles with clear separation of concerns:

```
rs-crud-api/
├── src/
│   ├── server.ts                    # Main server entry point
│   ├── core/                        # Core framework components
│   │   ├── config/                  # Configuration management
│   │   │   ├── app.config.ts        # Application configuration
│   │   │   └── config.validator.ts  # Config validation
│   │   ├── di/                      # Dependency injection
│   │   │   ├── container.ts         # DI container
│   │   │   └── types.ts             # DI types
│   │   ├── http/                    # HTTP abstractions
│   │   │   ├── request-handler.ts  # Request handling
│   │   │   ├── response.ts          # Response builder
│   │   │   ├── response-writer.ts   # Response writer
│   │   │   ├── error-response.factory.ts  # Error response factory
│   │   │   └── shutdown-manager.ts # Graceful shutdown
│   │   ├── logging/                 # Logging abstraction
│   │   │   ├── logger.interface.ts  # Logger interface
│   │   │   └── console-logger.ts   # Console logger implementation
│   │   ├── routing/                 # Router abstraction
│   │   │   ├── router.ts            # Router implementation
│   │   │   └── route.types.ts       # Route types
│   │   └── bootstrap.ts             # Dependency bootstrapping
│   ├── infrastructure/              # Infrastructure layer
│   │   └── clustering/              # Cluster management
│   │       ├── cluster-manager.ts   # Cluster manager
│   │       ├── sync-manager.ts      # Database sync manager
│   │       ├── worker-message-handler.ts  # Worker message handling
│   │       ├── load-balancer-factory.ts    # Load balancer factory
│   │       └── strategies/          # Load balancer strategies
│   │           ├── load-balancer-strategy.interface.ts
│   │           ├── round-robin-strategy.ts
│   │           └── random-strategy.ts
│   ├── features/                    # Feature modules
│   │   └── users/                   # User feature
│   │       ├── user.entity.ts       # User entity (if needed)
│   │       ├── user.repository.interface.ts  # Repository interface
│   │       ├── user.repository.ts   # Repository implementation
│   │       ├── user.service.interface.ts     # Service interface
│   │       ├── user.service.ts      # Service implementation
│   │       ├── user.controller.ts   # Controller
│   │       ├── user.routes.ts       # Routes
│   │       └── user.types.ts        # User-specific types
│   ├── shared/                      # Shared utilities
│   │   ├── middleware/              # Middleware
│   │   │   ├── request-validator.ts # Request validation
│   │   │   ├── uuid-validator.middleware.ts  # UUID validation
│   │   │   ├── timeout.ts           # Timeout middleware
│   │   │   ├── middleware-chain.ts  # Middleware chain
│   │   │   └── types.ts             # Middleware types
│   │   ├── guards/                  # Type guards
│   │   │   └── type-guards.ts       # Runtime type checking
│   │   └── utils/                   # Utilities
│   │       └── sanitizer.ts         # Data sanitization
│   ├── types/                       # Global types
│   │   └── user.types.ts           # User types
│   ├── utils/                       # Legacy utilities (for compatibility)
│   │   ├── constants.ts            # Constants
│   │   └── uuid-validator.ts       # UUID validator
│   ├── database/                    # Legacy database (for compatibility)
│   │   └── in-memory.db.ts         # Old database interface
│   ├── controllers/                 # Legacy controllers (deprecated)
│   ├── services/                    # Legacy services (deprecated)
│   └── routes/                      # Legacy routes (deprecated)
├── tests/                           # Test files
│   ├── api.test.ts                  # Integration tests
│   └── unit/                        # Unit tests
│       ├── services/                # Service unit tests
│       └── repositories/            # Repository unit tests
├── dist/                            # Build output
├── .env                             # Environment variables (not in git)
├── .env.example                     # Environment variables template
└── package.json
```

## Architecture

The project follows **Clean Architecture** principles:

1. **Core Layer** - Framework-agnostic business logic and abstractions
2. **Infrastructure Layer** - External concerns (HTTP, clustering, database)
3. **Features Layer** - Business features organized by domain
4. **Shared Layer** - Cross-cutting concerns (middleware, utilities)

### Key Design Patterns

- **Dependency Injection** - All dependencies injected via constructor
- **Repository Pattern** - Data access abstraction
- **Service Layer** - Business logic separation
- **Strategy Pattern** - Load balancer strategies
- **Factory Pattern** - Response and error factories

## Error Handling

The API provides comprehensive error handling:

- **400 Bad Request** - Invalid input, validation errors
- **404 Not Found** - Resource not found, route not found
- **500 Internal Server Error** - Unexpected server errors

All errors return a consistent JSON format with a message and optional field-specific errors.

## Cluster Mode Details

When running in cluster mode:

1. The primary process acts as a load balancer
2. Worker processes handle actual requests
3. Database state is synchronized via IPC messages
4. Only mutations (POST, PUT, DELETE) trigger synchronization
5. Synchronization uses delta updates for efficiency

## License

ISC
