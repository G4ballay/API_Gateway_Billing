import cors from "cors";
import 'dotenv/config';
import express from "express";
import router from "./routes/index.js";

const app = express();

// Middlewares globales
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  })
); 
app.use(express.json());

app.use(router);

export default app;