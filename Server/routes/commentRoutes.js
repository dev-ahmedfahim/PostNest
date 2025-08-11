import express from "express";
import {
  getCommentsByPostId,
  createComment,
  deleteCommentByAdmin
} from "../controllers/commentController.js";
import verifyJWT from "../middleware/verifyJWT.js";
import verifyAdmin from "../middleware/verifyAdmin.js";

const router = express.Router();

// This route will handle GET requests to /comments/:postId
router.get("/:postId", getCommentsByPostId);

// This route will handle POST requests to /comments
router.post("/", verifyJWT, createComment);
router.delete("/admin/:id", verifyJWT, verifyAdmin, deleteCommentByAdmin);

export default router;
