import { Router } from "express";
import healthCheckRoutes from "./api/healthCheckRoutes.js";
import authRoutes from "./api/authRoutes.js";

const router = Router();

router.use("/health", healthCheckRoutes);
router.use("/auth", authRoutes);    

export default router;
