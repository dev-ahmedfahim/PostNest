import React, { useState } from "react";
import { CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { useNavigate } from "react-router";

const CheckoutForm = ({ clientSecret }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);
  const token = localStorage.getItem("access-token");
  const navigate = useNavigate();

  // Mutation to confirm payment on our backend
  const confirmPaymentMutation = useMutation({
    mutationFn: (paymentData) => {
      return axios.post(
        "https://post-nest-server-side.vercel.app/payments/confirm",
        paymentData,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
    },
    onSuccess: () => {
      alert("Payment Successful! You are now a Gold Member.");
      navigate("/dashboard/my-profile");
    },
  });

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!stripe || !elements || !clientSecret) {
      return;
    }
    setProcessing(true);

    const { paymentIntent, error: confirmError } =
      await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement),
          billing_details: { name: "Anonymous User" }, // Or get from user profile
        },
      });

    if (confirmError) {
      setError(confirmError.message);
      setProcessing(false);
      return;
    }

    if (paymentIntent.status === "succeeded") {
      const paymentData = {
        transactionId: paymentIntent.id,
        amount: paymentIntent.amount / 100, // convert from cents
      };
      confirmPaymentMutation.mutate(paymentData);
    }
    setProcessing(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="p-4 border rounded-lg">
        <CardElement options={{ style: { base: { fontSize: "16px" } } }} />
      </div>
      {error && <p className="text-red-500 text-sm">{error}</p>}
      <button
        type="submit"
        disabled={!stripe || !clientSecret || processing}
        className="w-full bg-orange-500 text-white font-bold py-3 rounded-lg hover:bg-orange-600 disabled:bg-gray-400"
      >
        {processing ? "Processing..." : `Upgrade to Gold - $9.99/month`}
      </button>
    </form>
  );
};

export default CheckoutForm;
