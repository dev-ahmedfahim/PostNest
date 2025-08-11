import express from "express";
import {
  createUser,
  getAllUsers,
  getUserProfile,
  checkAdmin,
  makeAdmin,
  updateUserProfile
} from "../controllers/userController.js";
import verifyJWT from "../middleware/verifyJWT.js";
import verifyAdmin from "../middleware/verifyAdmin.js"; // 1. Import verifyAdmin

const router = express.Router();

router.post("/", createUser);
router.get("/", verifyJWT, verifyAdmin, getAllUsers); // 2. Protect this route for admins only

router.get("/profile", verifyJWT, getUserProfile);
router.get("/admin/:email", verifyJWT, checkAdmin);

// 3. Add the new route for making a user an admin
router.patch("/admin/:id", verifyJWT, verifyAdmin, makeAdmin);
router.patch("/profile", verifyJWT, updateUserProfile);

export default router;
  