import stripe from "stripe";
import { getDB } from "../config/db.js";

const stripeClient = stripe(process.env.STRIPE_SECRET_KEY);

export const createPaymentIntent = async (req, res) => {
  // For this project, the price is fixed at $9.99
  const amountInCents = 999;

  try {
    const paymentIntent = await stripeClient.paymentIntents.create({
      amount: amountInCents,
      currency: "usd",
      payment_method_types: ["card"],
    });

    res.send({
      clientSecret: paymentIntent.client_secret,
    });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

export const confirmPaymentAndUpdateUser = async (req, res) => {
  try {
    const db = getDB();
    const usersCollection = db.collection("users");
    const paymentsCollection = db.collection("payments");
    const userEmail = req.decoded.email;
    const paymentInfo = req.body;

    // 1. Update the user's badge to Gold
    const filter = { email: userEmail };
    const updateDoc = {
      $set: { badge: "Gold" },
    };
    const userUpdateResult = await usersCollection.updateOne(filter, updateDoc);

    // 2. Store payment information for records
    const paymentRecord = {
      ...paymentInfo,
      email: userEmail,
      date: new Date(),
    };
    const paymentInsertResult = await paymentsCollection.insertOne(
      paymentRecord
    );

    res.status(200).send({ userUpdateResult, paymentInsertResult });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};
