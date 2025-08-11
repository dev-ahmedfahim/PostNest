import express from "express";
import {
  createReport,
  getAllReports,
  resolveReport,
} from "../controllers/reportController.js";
import verifyJWT from "../middleware/verifyJWT.js";
import verifyAdmin from "../middleware/verifyAdmin.js";

const router = express.Router();

router.post("/", verifyJWT, createReport);
router.get("/", verifyJWT, verifyAdmin, getAllReports);
router.patch("/:id", verifyJWT, verifyAdmin, resolveReport);

export default router;
