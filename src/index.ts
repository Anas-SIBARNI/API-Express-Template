import 'dotenv/config';
import express from 'express';
import usersRouter from './routes/users';
import swaggerUi from 'swagger-ui-express';
import swaggerDocument from './swagger';

const app = express();
const PORT = process.env.PORT ?? 3000;

app.use(express.json());

// Routes
app.use('/users', usersRouter);
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Health check
app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => {
	console.log(`Server listening : http://localhost:${PORT}`);
});
