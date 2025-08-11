import express from "express";
import { getAllTags,createTag } from "../controllers/tagController.js";
import verifyJWT from "../middleware/verifyJWT.js";
import verifyAdmin from "../middleware/verifyAdmin.js";

const router = express.Router();

router.post("/", verifyJWT, verifyAdmin, createTag);

router.get("/", getAllTags);

export default router;
