import request from 'supertest';
import { expect, describe, it } from 'vitest';
import app from '../../app';

describe('GET /users', () => {
	it('should not return data users if not authenticated', async () => {
		const response = await request(app).get('/users');

		expect(response.status).toBe(401);
		expect(response.body).toEqual({
			error: 'Access denied. No token provided.',
		});
	});
});
