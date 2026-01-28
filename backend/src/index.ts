import express from 'express';
import cors from 'cors';
import { ENV } from './config/env'; 
import { clerkMiddleware } from '@clerk/express'

const app = express();

app.use(cors({origin: ENV.FRONTEND_URL}))
app.use(clerkMiddleware());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
    const { } = req.body
    res.json({
        message: "Welcome to SpotShare API - Powered by PostgreSQL, Drizzle ORM & Clerk Auth",
        endpoints: {
            users: "/api/users",
            products: "/api/spot",
            comments: "/api/comments",
        },
    });
});

app.listen(ENV.PORT, () => {
    console.log(`Server is up and running on Port http://localhost:${ENV.PORT}`)
})
