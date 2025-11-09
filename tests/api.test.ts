import http from 'node:http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { bootstrap } from '../src/core/bootstrap';

const PORT = 4000;
const BASE_URL = `http://localhost:${PORT}`;

const makeRequest = (
  method: string,
  path: string,
  body?: unknown
): Promise<{ statusCode: number; data: unknown }> => {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname,
      method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    const req = http.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk.toString();
      });

      res.on('end', () => {
        try {
          const parsed = data ? JSON.parse(data) : null;
          resolve({ statusCode: res.statusCode || 200, data: parsed });
        } catch {
          resolve({ statusCode: res.statusCode || 200, data: data || null });
        }
      });
    });

    req.on('error', reject);

    if (body) {
      req.write(JSON.stringify(body));
    }

    req.end();
  });
};

describe('CRUD API Tests', () => {
  let server: http.Server;

  beforeAll(async () => {
    const { createServer } = await import('../src/server');
    server = createServer(PORT);
    await new Promise((resolve) => setTimeout(resolve, 100));
  });

  afterAll(() => {
    const { repository } = bootstrap();
    repository.clear();
    server.close();
  });

  describe('Scenario 1: Full CRUD Flow', () => {
    it('should return empty array when getting all users initially', async () => {
      const response = await makeRequest('GET', '/api/users');
      expect(response.statusCode).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);
      expect((response.data as unknown[]).length).toBe(0);
    });

    it('should create a new user', async () => {
      const newUser = {
        username: 'John Doe',
        age: 30,
        hobbies: ['reading', 'coding'],
      };

      const response = await makeRequest('POST', '/api/users', newUser);
      expect(response.statusCode).toBe(201);
      expect(response.data).toHaveProperty('id');
      expect((response.data as { username: string }).username).toBe('John Doe');
      expect((response.data as { age: number }).age).toBe(30);
      expect((response.data as { hobbies: string[] }).hobbies).toEqual(['reading', 'coding']);
    });

    it('should get the created user by id', async () => {
      const newUser = {
        username: 'Jane Doe',
        age: 25,
        hobbies: ['swimming'],
      };

      const createResponse = await makeRequest('POST', '/api/users', newUser);
      expect(createResponse.statusCode).toBe(201);
      const userId = (createResponse.data as { id: string }).id;

      const getResponse = await makeRequest('GET', `/api/users/${userId}`);
      expect(getResponse.statusCode).toBe(200);
      expect((getResponse.data as { id: string }).id).toBe(userId);
      expect((getResponse.data as { username: string }).username).toBe('Jane Doe');
    });

    it('should update the created user', async () => {
      const newUser = {
        username: 'Bob Smith',
        age: 35,
        hobbies: ['gaming'],
      };

      const createResponse = await makeRequest('POST', '/api/users', newUser);
      const userId = (createResponse.data as { id: string }).id;

      const updatedUser = {
        username: 'Bob Smith Updated',
        age: 36,
        hobbies: ['gaming', 'reading'],
      };

      const updateResponse = await makeRequest('PUT', `/api/users/${userId}`, updatedUser);
      expect(updateResponse.statusCode).toBe(200);
      expect((updateResponse.data as { id: string }).id).toBe(userId);
      expect((updateResponse.data as { username: string }).username).toBe('Bob Smith Updated');
      expect((updateResponse.data as { age: number }).age).toBe(36);
      expect((updateResponse.data as { hobbies: string[] }).hobbies).toEqual(['gaming', 'reading']);
    });

    it('should delete the created user', async () => {
      const newUser = {
        username: 'Alice Brown',
        age: 28,
        hobbies: ['dancing'],
      };

      const createResponse = await makeRequest('POST', '/api/users', newUser);
      const userId = (createResponse.data as { id: string }).id;

      const deleteResponse = await makeRequest('DELETE', `/api/users/${userId}`);
      expect(deleteResponse.statusCode).toBe(204);
    });

    it('should return 404 when trying to get deleted user', async () => {
      const newUser = {
        username: 'Charlie Wilson',
        age: 40,
        hobbies: ['singing'],
      };

      const createResponse = await makeRequest('POST', '/api/users', newUser);
      const userId = (createResponse.data as { id: string }).id;

      await makeRequest('DELETE', `/api/users/${userId}`);

      const getResponse = await makeRequest('GET', `/api/users/${userId}`);
      expect(getResponse.statusCode).toBe(404);
      expect((getResponse.data as { message: string }).message).toBe('User not found.');
    });
  });

  describe('Scenario 2: Error Handling', () => {
    it('should return 400 for invalid UUID', async () => {
      const response = await makeRequest('GET', '/api/users/invalid-uuid');
      expect(response.statusCode).toBe(400);
      expect((response.data as { message: string }).message).toBe(
        'Invalid userId. Must be a valid UUID.'
      );
    });

    it('should return 404 for non-existent user', async () => {
      const validUUID = '123e4567-e89b-12d3-a456-426614174000';
      const response = await makeRequest('GET', `/api/users/${validUUID}`);
      expect(response.statusCode).toBe(404);
      expect((response.data as { message: string }).message).toBe('User not found.');
    });

    it('should return 400 when creating user with missing fields', async () => {
      const incompleteUser = {
        username: 'Test User',
        hobbies: ['test'],
      };

      const response = await makeRequest('POST', '/api/users', incompleteUser);
      expect(response.statusCode).toBe(400);
      expect((response.data as { message: string }).message).toBe(
        'Request body does not contain required fields.'
      );
    });

    it('should return 400 when creating user with invalid data types', async () => {
      const invalidUser = {
        username: 'Test User',
        age: 'not-a-number',
        hobbies: ['test'],
      };

      const response = await makeRequest('POST', '/api/users', invalidUser);
      expect(response.statusCode).toBe(400);
    });

    it('should return 404 for non-existing route', async () => {
      const response = await makeRequest('GET', '/api/non-existing-route');
      expect(response.statusCode).toBe(404);
      expect((response.data as { message: string }).message).toBe('Route not found.');
    });
  });

  describe('Scenario 3: Edge Cases', () => {
    it('should handle empty hobbies array', async () => {
      const newUser = {
        username: 'Empty Hobbies User',
        age: 20,
        hobbies: [],
      };

      const response = await makeRequest('POST', '/api/users', newUser);
      expect(response.statusCode).toBe(201);
      expect((response.data as { hobbies: string[] }).hobbies).toEqual([]);
    });

    it('should handle user with multiple hobbies', async () => {
      const newUser = {
        username: 'Multi Hobby User',
        age: 25,
        hobbies: ['reading', 'coding', 'swimming', 'gaming', 'dancing'],
      };

      const response = await makeRequest('POST', '/api/users', newUser);
      expect(response.statusCode).toBe(201);
      expect((response.data as { hobbies: string[] }).hobbies).toHaveLength(5);
    });

    it('should handle age of 0', async () => {
      const newUser = {
        username: 'Zero Age User',
        age: 0,
        hobbies: ['test'],
      };

      const response = await makeRequest('POST', '/api/users', newUser);
      expect(response.statusCode).toBe(201);
      expect((response.data as { age: number }).age).toBe(0);
    });

    it('should return all users after creating multiple', async () => {
      const { repository } = bootstrap();
      repository.clear();
      
      const initialResponse = await makeRequest('GET', '/api/users');
      expect(initialResponse.statusCode).toBe(200);
      expect((initialResponse.data as unknown[]).length).toBe(0);

      await makeRequest('POST', '/api/users', {
        username: 'User 1',
        age: 20,
        hobbies: ['hobby1'],
      });

      await makeRequest('POST', '/api/users', {
        username: 'User 2',
        age: 25,
        hobbies: ['hobby2'],
      });

      await makeRequest('POST', '/api/users', {
        username: 'User 3',
        age: 30,
        hobbies: ['hobby3'],
      });

      const response = await makeRequest('GET', '/api/users');
      expect(response.statusCode).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);
      expect((response.data as unknown[]).length).toBe(3);
    });
  });
});
