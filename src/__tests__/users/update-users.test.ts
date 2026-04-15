import request from 'supertest';
import { expect, describe, it, beforeEach, afterAll } from 'vitest';
import app from '../../app';
import sql from '../../db';

describe('PATCH /users/:id', () => {
	beforeEach(async () => {
		await sql`TRUNCATE TABLE users RESTART IDENTITY CASCADE`;
	});

	afterAll(async () => {
		await sql`TRUNCATE TABLE users RESTART IDENTITY CASCADE`;
	});

	it('should not update user if not authenticated', async () => {
		const response = await request(app).patch('/users/1').send({
			name: 'Updated Name',
		});

		expect(response.status).toBe(401);
		expect(response.body.error).toBe('Access denied. No token provided.');
	});

	it('should not update user if role level is < 2', async () => {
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

		// Try to PATCH /users/1
		const response = await request(app)
			.patch('/users/1')
			.set('Authorization', `Bearer ${token}`)
			.send({
				name: 'Updated Name',
			});

		expect(response.status).toBe(403);
		expect(response.body.error).toContain('Forbidden. Role level 2 required.');
	});

	it('should return 400 if no fields are provided', async () => {
		// Register employee with enough persimissions
		await request(app).post('/users/register').send({
			name: 'employee',
			email: 'employee@example.com',
			password: 'password123',
			role_level: 2,
		});

		const loginResponse = await request(app).post('/users/login').send({
			email: 'employee@example.com',
			password: 'password123',
		});

		const token = loginResponse.body.token;

		const response = await request(app)
			.patch('/users/1')
			.set('Authorization', `Bearer ${token}`)
			.send({});

		expect(response.status).toBe(400);
		expect(response.body.error).toBe('One field at least needed');
	});

	it('should update user name successfully', async () => {
		// Register employee with enough persimissions
		await request(app).post('/users/register').send({
			name: 'employee',
			email: 'employee@example.com',
			password: 'password123',
			role_level: 2,
		});

		const loginResponse = await request(app).post('/users/login').send({
			email: 'employee@example.com',
			password: 'password123',
		});

		const token = loginResponse.body.token;

		const response = await request(app)
			.patch('/users/1')
			.set('Authorization', `Bearer ${token}`)
			.send({
				name: 'New employee Name',
			});

		expect(response.status).toBe(200);
		expect(response.body.name).toBe('New employee Name');
		expect(response.body.email).toBe('employee@example.com');
	});

	it('should update user email and role_level', async () => {
		// Register employee with enough permissions²
		await request(app).post('/users/register').send({
			name: 'employee',
			email: 'employee@example.com',
			password: 'password123',
			role_level: 2,
		});

		const loginResponse = await request(app).post('/users/login').send({
			email: 'employee@example.com',
			password: 'password123',
		});

		const token = loginResponse.body.token;

		const response = await request(app)
			.patch('/users/1')
			.set('Authorization', `Bearer ${token}`)
			.send({
				email: 'newemployee@example.com',
				role_level: 3,
			});

		expect(response.status).toBe(200);
		expect(response.body.email).toBe('newemployee@example.com');
		expect(response.body.role_level).toBe(3);
	});

	it('should update user password', async () => {
		// Register employee with enough permissions
		await request(app).post('/users/register').send({
			name: 'employee',
			email: 'employee@example.com',
			password: 'password123',
			role_level: 2,
		});

		const loginResponse = await request(app).post('/users/login').send({
			email: 'employee@example.com',
			password: 'password123',
		});

		const token = loginResponse.body.token;

		// Update password
		const passwordUpdateResponse = await request(app)
			.patch('/users/1')
			.set('Authorization', `Bearer ${token}`)
			.send({
				password: 'newpassword456',
			});
		expect(passwordUpdateResponse.status).toBe(200);

        // Try to login with old password
		const oldLogin = await request(app).post('/users/login').send({
			email: 'employee@example.com',
			password: 'password123',
		});
		expect(oldLogin.status).toBe(401);

        // Try to login with new password
		const newLogin = await request(app).post('/users/login').send({
			email: 'employee@example.com',
			password: 'newpassword456',
		});
		expect(newLogin.status).toBe(200);
	});
});

afterAll(async () => {
	await sql.end();
});
