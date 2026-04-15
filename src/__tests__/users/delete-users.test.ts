import request from 'supertest';
import { expect, describe, it, beforeEach, afterAll } from 'vitest';
import app from '../../app';
import sql from '../../db';

describe('DELETE /users/:id', () => {
	beforeEach(async () => {
		await sql`TRUNCATE TABLE users RESTART IDENTITY CASCADE`;
	});

	afterAll(async () => {
		await sql`TRUNCATE TABLE users RESTART IDENTITY CASCADE`;
	});

	it('should not delete user if not authenticated', async () => {
		const response = await request(app).delete('/users/1');

		expect(response.status).toBe(401);
		expect(response.body.error).toBe('Access denied. No token provided.');
	});

	it('should not delete user if role level is < 2', async () => {
		// Register a user with role level 1
		await request(app).post('/users/register').send({
			name: 'Simple User',
			email: 'simpleuser@example.com',
			password: 'password123',
			role_level: 1,
		});

		// Login
		const loginResponse = await request(app).post('/users/login').send({
			email: 'simpleuser@example.com',
			password: 'password123',
		});

		const token = loginResponse.body.token;

		// Try to DELETE /users/1
		const response = await request(app)
			.delete('/users/1')
			.set('Authorization', `Bearer ${token}`);

		expect(response.status).toBe(403);
		expect(response.body.error).toContain('Forbidden. Role level 2 required.');
	});

	it('should delete user successfully as employee with enough permissions', async () => {
		await request(app).post('/users/register').send({
			name: 'Employee',
			email: 'employee@example.com',
			password: 'password123',
			role_level: 2,
		});

		await request(app).post('/users/register').send({
			name: 'To Delete',
			email: 'todelete@example.com',
			password: 'password123',
		});

		const loginResponse = await request(app).post('/users/login').send({
			email: 'employee@example.com',
			password: 'password123',
		});

		const token = loginResponse.body.token;

		const response = await request(app)
			.delete('/users/2')
			.set('Authorization', `Bearer ${token}`);

		expect(response.status).toBe(200);
		expect(response.body.message).toBe('Deleted');
		expect(response.body.user.email).toBe('todelete@example.com');

		const checkNotFoundResponse = await request(app)
			.get('/users/2')
			.set('Authorization', `Bearer ${token}`);
		
		expect(checkNotFoundResponse.status).toBe(404);
	});
});

afterAll(async () => {
	await sql.end();
});
