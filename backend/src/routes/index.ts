import { Router } from "express";
import healthCheckRoutes from "./api/healthCheckRoutes.js";
import authRoutes from "./api/authRoutes.js";
import usersRoutes from "./api/usersRoutes.js";
import keyRoutes from "./api/keyRoutes.js";

const router = Router();

router.use("/health", healthCheckRoutes);
router.use("/auth", authRoutes);
router.use("/users", usersRoutes);
router.use("/keys",keyRoutes);

export default router;
