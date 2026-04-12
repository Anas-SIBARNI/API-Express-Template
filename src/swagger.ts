// SWAGGER DOCUMENTATION

const swaggerDocument = {
    openapi: '3.0.0',
    info: {
        title: 'API Express',
        version: '1.0.0',
    },
    paths: {
        '/users': {
            get: {
                summary: 'Receive all users\'s data',
                responses: {
                    200: { description: 'users list' },
                },
            },
            post: {
                summary: 'Register a new user',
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
                                    password: { type: 'string', example: 'hashed_secret123' },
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
        '/users/{id}': {
            get: {
                summary: 'Receive user\'s data by id',
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
                responses: {
                    200: { description: 'User found' },
                    404: { description: 'User not found' },
                },
            },
            patch: {
                summary: 'Update user\'s data',
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
                requestBody: {
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    name: { type: 'string', example: 'Anas Updated' },
                                    email: { type: 'string', example: 'new@example.com' },
                                    password: { type: 'string', example: 'new_hashed_password' },
                                },
                            },
                        },
                    },
                },
                responses: {
                    200: { description: 'User\'s data updated' },
                    404: { description: 'Missing field(s)' },
                    409: { description: 'Email already used' },
                },
            },
            delete: {
                summary: 'Delete user\'s data',
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
                responses: {
                    200: { description: 'User\'s data deleted' },
                    404: { description: 'User not found' },
                },
            },
        },
    },
}

export default swaggerDocument