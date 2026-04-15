import request from 'supertest';
import { expect, describe, it, beforeEach, afterAll, beforeAll } from 'vitest';
import app from '../../app';
import sql from '../../db';

describe('GET /users', () => {
	beforeEach(async () => {
		await sql`TRUNCATE TABLE users RESTART IDENTITY CASCADE`;
	});

	afterAll(async () => {
		await sql`TRUNCATE TABLE users RESTART IDENTITY CASCADE`;
	});

	it('should not return users if not authenticated', async () => {
		const response = await request(app).get('/users');

		expect(response.status).toBe(401);
		expect(response.body).toEqual({
			error: 'Access denied. No token provided.',
		});
	});

	it('should not return users if role level is < 2', async () => {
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

		// Try to GET /users
		const response = await request(app)
			.get('/users')
			.set('Authorization', `Bearer ${token}`);

		expect(response.status).toBe(403);
		expect(response.body.error).toContain('Forbidden. Role level 2 required.');
	});

	it('should return 200 and a list of users for an authenticated user with enough permission', async () => {
		// Register a user with enough persimissions
		await request(app).post('/users/register').send({
			name: 'User',
			email: 'user@example.com',
			password: 'password123',
			role_level: 2,
		});

		// Login
		const loginResponse = await request(app).post('/users/login').send({
			email: 'user@example.com',
			password: 'password123',
		});

		const token = loginResponse.body.token;

		// Fetch all data users
		const response = await request(app)
			.get('/users')
			.set('Authorization', `Bearer ${token}`);

		expect(response.status).toBe(200);
		expect(Array.isArray(response.body)).toBe(true);
		expect(response.body.length).toBe(1);
		expect(response.body[0].email).toBe('user@example.com');
		expect(response.body[0].role_level).toBe(2);
		expect(response.body[0]).not.toHaveProperty('password');
	});
});

describe('GET /users/:id', () => {
	beforeEach(async () => {
		await sql`TRUNCATE TABLE users RESTART IDENTITY CASCADE`;
	});

	afterAll(async () => {
		await sql`TRUNCATE TABLE users RESTART IDENTITY CASCADE`;
	});

	it('should not return user if not authenticated', async () => {
		const response = await request(app).get('/users/1');

		expect(response.status).toBe(401);
		expect(response.body).toEqual({
			error: 'Access denied. No token provided.',
		});
	});

	it('should not return user if role level is < 2', async () => {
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

		// Try to GET /users/1
		const response = await request(app)
			.get('/users/1')
			.set('Authorization', `Bearer ${token}`);

		expect(response.status).toBe(403);
		expect(response.body.error).toContain('Forbidden. Role level 2 required.');
	});

	it('should return 200 and user for an authenticated user with enough permission', async () => {
		// Register a user with enough persimissions
		await request(app).post('/users/register').send({
			name: 'User',
			email: 'user@example.com',
			password: 'password123',
			role_level: 2,
		});

		// Login
		const loginResponse = await request(app).post('/users/login').send({
			email: 'user@example.com',
			password: 'password123',
		});

		const token = loginResponse.body.token;

		// Fetch user data
		const response = await request(app)
			.get('/users/1')
			.set('Authorization', `Bearer ${token}`);

		expect(response.status).toBe(200);
		expect(response.body.email).toBe('user@example.com');
		expect(response.body.role_level).toBe(2);
		expect(response.body).not.toHaveProperty('password');
	});
});

afterAll(async () => {
	await sql.end();
});