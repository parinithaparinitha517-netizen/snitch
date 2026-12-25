import express from 'express';
import morgan from 'morgan';
import router from './routes/auth.routes.js';
import productRouter from './routes/product.routes.js';
import cors from 'cors';
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import {config} from './config/config.js';
import cookieParser from 'cookie-parser';


const app = express();

app.use(cookieParser());

passport.use(new GoogleStrategy({
    clientID: config.CLIENT_ID,
    clientSecret: config.CLIENT_SECRET,
    callbackURL: 'http://localhost:3000/auth/google/callback'
}, (_accessToken, _refreshToken, profile, done) => {
    done(null, profile);
}));

app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

app.use(cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(passport.initialize());

app.use('/auth', router);
app.use('/products', productRouter);
app.get('/health', (_request, response) => {
    response.status(200).json({ status: 'ok' });
});

app.use((_request, response) => {
    response.status(404).json({ message: 'Route not found' });
});

export default app;