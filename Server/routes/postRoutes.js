import express from "express";
import {
  getAllPosts,
  createPost,
  getPostById,
  getMyPosts,
  deletePost,
  handleVote,
  updatePostVisibility 
} from "../controllers/postController.js";
import verifyJWT from "../middleware/verifyJWT.js";

const router = express.Router();

// --- Public Routes ---
router.get("/", getAllPosts);

// --- Protected Routes ---
router.post("/", verifyJWT, createPost);
router.get("/my-posts", verifyJWT, getMyPosts); 


router.get("/:id", getPostById);
router.delete("/:id", verifyJWT, deletePost); 
router.patch("/vote/:id", verifyJWT, handleVote);
router.patch("/visibility/:id", verifyJWT, updatePostVisibility);

export default router;
