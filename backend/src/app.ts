import cors from "cors";
import { globalIpLimit } from "./middlewares/ip-limit.middleware.js";
import 'dotenv/config';
import express from "express";
import router from "./routes/index.js";
import gatewayRoutes from "./routes/api/gateway.routes.js";
import { errorHandler } from "./middlewares/error-handler.middleware.js";
import { resourceNotFound } from "./middlewares/resource-not-found.middleware.js";
import { requestLog } from "./middlewares/request-log.middleware.js";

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
app.use(requestLog);

app.use(globalIpLimit);

app.use("/gateway", gatewayRoutes);

app.use(express.json());

app.use(router);

app.use(resourceNotFound);
app.use(errorHandler);

export default app;