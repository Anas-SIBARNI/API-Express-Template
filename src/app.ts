import express from 'express';
import usersRouter from './routes/users';
import swaggerUi from 'swagger-ui-express';
import swaggerDocument from './swagger';
import { errorHandler } from './middlewares/error';

const app = express();
app.use(express.json());

// Routes
app.use('/users', usersRouter);
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Health check
app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.use(errorHandler);

export default app;