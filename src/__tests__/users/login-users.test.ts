import request from 'supertest';
import { expect, describe, it, beforeEach, afterAll } from 'vitest';
import app from '../../app';
import sql from '../../db';

describe('POST /users/login', () => {
	beforeEach(async () => {
		await sql`TRUNCATE TABLE users RESTART IDENTITY CASCADE`;
		
		// Register a test user for login
		await request(app).post('/users/register').send({
			name: 'Login User',
			email: 'login@example.com',
			password: 'password123',
			role_level: 1,
		});
	});

	afterAll(async () => {
		await sql`TRUNCATE TABLE users RESTART IDENTITY CASCADE`;
	});

	it('should login successfully with correct credentials', async () => {
		const response = await request(app).post('/users/login').send({
			email: 'login@example.com',
			password: 'password123',
		});

		expect(response.status).toBe(200);
		expect(response.body).toHaveProperty('token');
		expect(response.body.user.email).toBe('login@example.com');
		expect(response.body.user.name).toBe('Login User');
		expect(response.body.user).not.toHaveProperty('password');
		
		// Basic JWT structure check (3 parts separated by dots)
		expect(response.body.token.split('.').length).toBe(3);
	});

	it('should return 404 if email does not exist', async () => {
		const response = await request(app).post('/users/login').send({
			email: 'nonexistent@example.com',
			password: 'password123',
		});

		expect(response.status).toBe(404);
		expect(response.body.error).toBe('User not found');
	});

	it('should return 401 if password is incorrect', async () => {
		const response = await request(app).post('/users/login').send({
			email: 'login@example.com',
			password: 'wrongpassword',
		});

		expect(response.status).toBe(401);
		expect(response.body.error).toBe('Invalid password');
	});

	it('should return 400 if email or password is missing', async () => {
		const noEmail = await request(app).post('/users/login').send({
			password: 'password123',
		});
		expect(noEmail.status).toBe(400);
		expect(noEmail.body).toHaveProperty('errors');
		expect(Array.isArray(noEmail.body.errors.email)).toBe(true);
		expect(noEmail.body.errors.email.length).toBeGreaterThan(0);

		const noPassword = await request(app).post('/users/login').send({
			email: 'login@example.com',
		});
		expect(noPassword.status).toBe(400);
		expect(noPassword.body).toHaveProperty('errors');
		expect(Array.isArray(noPassword.body.errors.password)).toBe(true);
		expect(noPassword.body.errors.password.length).toBeGreaterThan(0);
	});
});

afterAll(async () => {
	await sql.end();
});
