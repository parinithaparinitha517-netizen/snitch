import express from 'express';
import morgan from 'morgan';
import router from './routes/auth.routes.js'

const app = express();

app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/api/auth',router)
app.get('/health', (_request, response) => {
  response.status(200).json({ status: 'ok' });
});

app.use((_request, response) => {
  response.status(404).json({ message: 'Route not found' });
});

export default app;
