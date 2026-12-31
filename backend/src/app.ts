import cors from "cors";
import { globalIpLimit } from "./middlewares/ipLimit.js";
import 'dotenv/config';
import express from "express";
import router from "./routes/index.js";
import gatewayRoutes from "./routes/api/gatewayRoutes.js";
import { errorHandler } from "./middlewares/errorHandler.js";

const app = express();

// Cuántos proxies propios hay delante. 0 = los clientes se conectan directo
app.set('trust proxy', Number(process.env.TRUST_PROXY_HOPS) || 0);

// Middlewares globales
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  })
); 

app.use(globalIpLimit);

app.use("/gateway", gatewayRoutes);

app.use(express.json());

app.use(router);

app.use(errorHandler);

export default app;