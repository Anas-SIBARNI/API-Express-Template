// SWAGGER DOCUMENTATION

const swaggerDocument = {
	openapi: '3.0.0',
	info: {
		title: 'API Express',
		version: '1.0.0',
	},
	components: {
		securitySchemes: {
			bearerAuth: {
				type: 'http',
				scheme: 'bearer',
				bearerFormat: 'JWT',
			},
		},
	},
	paths: {
		'/users/register': {
			post: {
				summary: 'Register a new user (Public)',
				tags: ['Authentication'],
				requestBody: {
					required: true,
					content: {
						'application/json': {
							schema: {
								type: 'object',
								required: ['name', 'email', 'password'],
								properties: {
									name: { type: 'string', example: 'Anas' },
									email: { type: 'string', example: 'anas@example.com' },
									password: { type: 'string', example: 'secret123' },
									role_level: {
										type: 'integer',
										example: 1,
										description: 'Optional (default is 0)',
									},
								},
							},
						},
					},
				},
				responses: {
					201: { description: 'User registered' },
					400: { description: 'Missing field(s)' },
					409: { description: 'Email already used' },
				},
			},
		},
		'/users/login': {
			post: {
				summary: 'Login to get access token',
				tags: ['Authentication'],
				requestBody: {
					required: true,
					content: {
						'application/json': {
							schema: {
								type: 'object',
								required: ['email', 'password'],
								properties: {
									email: { type: 'string', example: 'anas@example.com' },
									password: { type: 'string', example: 'secret123' },
								},
							},
						},
					},
				},
				responses: {
					200: {
						description: 'Login successful',
						content: {
							'application/json': {
								schema: {
									type: 'object',
									properties: {
                                        token: { type: 'string' },
										user: {
											type: 'object',
											properties: {
												id: { type: 'integer' },
												name: { type: 'string' },
												email: { type: 'string' },
												role_level: { type: 'integer' },
											},
										},
									},
								},
							},
						},
					},
					400: { description: 'Email and password required' },
					401: { description: 'Invalid password' },
					404: { description: 'User not found' },
				},
			},
		},
		'/users': {
			get: {
				summary: "Receive all users' data",
				tags: ['Users'],
				security: [{ bearerAuth: [] }],
				responses: {
					200: { description: 'users list' },
					401: { description: 'Unauthorized' },
					403: { description: 'Forbidden - Role level 2 required' },
				},
			},
			post: {
				summary: 'Register a new user',
				tags: ['Users'],
				security: [{ bearerAuth: [] }],
				requestBody: {
					required: true,
					content: {
						'application/json': {
							schema: {
								type: 'object',
								required: ['name', 'email', 'password'],
								properties: {
									name: { type: 'string', example: 'Anas' },
									email: { type: 'string', example: 'anas@example.com' },
									password: { type: 'string', example: 'secret123' },
									role_level: {
										type: 'integer',
										example: 1,
										description: 'Optional (default is 0)',
									},
								},
							},
						},
					},
				},
				responses: {
					201: { description: 'User created' },
					400: { description: 'Missing field(s)' },
					401: { description: 'Unauthorized' },
					403: { description: 'Forbidden - Role level 2 required' },
					409: { description: 'Email already used' },
				},
			},
		},
		'/users/{id}': {
			get: {
				summary: "Receive user's data by id",
				tags: ['Users'],
				security: [{ bearerAuth: [] }],
				parameters: [
					{
						name: 'id',
						in: 'path',
						required: true,
						schema: { type: 'integer' },
					},
				],
				responses: {
					200: { description: 'User found' },
					401: { description: 'Unauthorized' },
					403: { description: 'Forbidden - Role level 2 required' },
					404: { description: 'User not found' },
				},
			},
			patch: {
				summary: "Update user's data",
				tags: ['Users'],
				security: [{ bearerAuth: [] }],
				parameters: [
					{
						name: 'id',
						in: 'path',
						required: true,
						schema: { type: 'integer' },
					},
				],
				requestBody: {
					content: {
						'application/json': {
							schema: {
								type: 'object',
								properties: {
									name: { type: 'string', example: 'Anas Updated' },
									email: { type: 'string', example: 'new@example.com' },
									password: { type: 'string', example: 'new_secret123' },
									role_level: { type: 'integer', example: 5 },
								},
							},
						},
					},
				},
				responses: {
					200: { description: "User's data updated" },
					400: { description: 'One field at least needed' },
					401: { description: 'Unauthorized' },
					403: { description: 'Forbidden - Role level 2 required' },
					404: { description: 'User not found' },
					409: { description: 'Email already used' },
				},
			},
			delete: {
				summary: "Delete user's data",
				tags: ['Users'],
				security: [{ bearerAuth: [] }],
				parameters: [
					{
						name: 'id',
						in: 'path',
						required: true,
						schema: { type: 'integer' },
					},
				],
				responses: {
					200: { description: "User's data deleted" },
					401: { description: 'Unauthorized' },
					403: { description: 'Forbidden - Role level 2 required' },
					404: { description: 'User not found' },
				},
			},
		},
	},
};

export default swaggerDocument;
