import express from "express";
import { getAdminStats } from "../controllers/adminController.js";
import verifyJWT from "../middleware/verifyJWT.js";
import verifyAdmin from "../middleware/verifyAdmin.js";

const router = express.Router();

router.get("/stats", verifyJWT, verifyAdmin, getAdminStats);

export default router;
