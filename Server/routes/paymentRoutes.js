import express from "express";
import {
  createPaymentIntent,
  confirmPaymentAndUpdateUser,
} from "../controllers/paymentController.js";
import verifyJWT from "../middleware/verifyJWT.js";

const router = express.Router();

router.post("/create-payment-intent", verifyJWT, createPaymentIntent);
router.post("/confirm", verifyJWT, confirmPaymentAndUpdateUser);

export default router;
