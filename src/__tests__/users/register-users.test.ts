import request from 'supertest';
import { expect, describe, it, beforeEach, afterAll } from 'vitest';
import app from '../../app';
import sql from '../../db';

describe('POST /users/register (Public)', () => {
	beforeEach(async () => {
		await sql`TRUNCATE TABLE users RESTART IDENTITY CASCADE`;
	});

	afterAll(async () => {
		await sql`TRUNCATE TABLE users RESTART IDENTITY CASCADE`;
	});

	it('should register a new user successfully', async () => {
		const response = await request(app).post('/users/register').send({
			name: 'Test User',
			email: 'test@example.com',
			password: 'password123',
		});

		expect(response.status).toBe(201);
		expect(response.body).toHaveProperty('id');
		expect(response.body.name).toBe('Test User');
		expect(response.body.email).toBe('test@example.com');
		expect(response.body.role_level).toBe(0);				// Default role level
		expect(response.body).not.toHaveProperty('password');
	});

	it('should register a new user with custom role_level', async () => {
		const response = await request(app).post('/users/register').send({
			name: 'Employee User',
			email: 'employee@example.com',
			password: 'password123',
			role_level: 2,
		});

		expect(response.status).toBe(201);
		expect(response.body.role_level).toBe(2);
	});

	it('should return 400 if name is missing', async () => {
		const response = await request(app).post('/users/register').send({
			email: 'test@example.com',
			password: 'password123',
		});

		expect(response.status).toBe(400);
		expect(response.body).toHaveProperty('errors');
		expect(Array.isArray(response.body.errors.name)).toBe(true);
		expect(response.body.errors.name.length).toBeGreaterThan(0);
	});

	it('should return 400 if email is missing', async () => {
		const response = await request(app).post('/users/register').send({
			name: 'Test User',
			password: 'password123',
		});

		expect(response.status).toBe(400);
		expect(response.body).toHaveProperty('errors');
		expect(Array.isArray(response.body.errors.email)).toBe(true);
		expect(response.body.errors.email.length).toBeGreaterThan(0);
	});

	it('should return 400 if password is missing', async () => {
		const response = await request(app).post('/users/register').send({
			name: 'Test User',
			email: 'test@example.com',
		});

		expect(response.status).toBe(400);
		expect(response.body).toHaveProperty('errors');
		expect(Array.isArray(response.body.errors.password)).toBe(true);
		expect(response.body.errors.password.length).toBeGreaterThan(0);
	});

	it('should return 409 if email already exists', async () => {
		// First registration
		await request(app).post('/users/register').send({
			name: 'User 1',
			email: 'duplicate@example.com',
			password: 'password123',
		});

		// Second registration with same email
		const response = await request(app).post('/users/register').send({
			name: 'User 2',
			email: 'duplicate@example.com',
			password: 'password123',
		});

		expect(response.status).toBe(409);
		expect(response.body.error).toBe('Email already used');
	});
});


afterAll(async () => {
	await sql.end();
});
