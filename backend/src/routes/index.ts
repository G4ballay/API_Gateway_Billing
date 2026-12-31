import { Router } from "express";
import healthCheckRoutes from "./api/healthCheckRoutes.js";
import authRoutes from "./api/authRoutes.js";
import usersRoutes from "./api/usersRoutes.js";
import keyRoutes from "./api/keyRoutes.js";
import serviceRoutes from "./api/serviceRoutes.js";
import { authIpLimit } from "../middlewares/ipLimit.js";
import paymentRoutes from "./api/paymentRoutes.js";
import webhookRoutes from "./api/webhookRoutes.js";
import usageRoutes from "./api/usageRoutes.js";
import adminRoutes from "./api/adminRoutes.js";
import notificationRoutes from "./api/notificationRoutes.js";

const router = Router();

router.use("/health", healthCheckRoutes);
router.use("/auth",authIpLimit, authRoutes);
router.use("/users", usersRoutes);
router.use("/keys",keyRoutes);
router.use("/services", serviceRoutes);
router.use("/payments", paymentRoutes);
router.use("/webhooks", webhookRoutes);
router.use("/usage", usageRoutes);
router.use("/admin", adminRoutes);
router.use("/notifications", notificationRoutes);

export default router;
