import { Router } from "express";
import healthCheckRoutes from "./api/healthCheckRoutes.js";
import authRoutes from "./api/authRoutes.js";
import usersRoutes from "./api/usersRoutes.js";
import keyRoutes from "./api/keyRoutes.js";
import serviceRoutes from "./api/serviceRoutes.js";
import gatewayRoutes from "./api/gatewayRoutes.js";

const router = Router();

router.use("/health", healthCheckRoutes);
router.use("/auth", authRoutes);
router.use("/gateway", gatewayRoutes);
router.use("/users", usersRoutes);
router.use("/keys",keyRoutes);
router.use("/services", serviceRoutes);

export default router;
