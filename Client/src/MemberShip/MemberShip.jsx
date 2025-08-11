import React from "react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import CheckoutForm from "./CheckoutForm";

// Make sure this is your actual Stripe Publishable Key
const stripePromise = loadStripe(
  "pk_test_51Rrg0DBQyeb3kiByFJ2VsR3oktbbS0T32OjeOXbeTCW0OJFyzkRmcXpOOnKrWYCdUdkIlaMVyzon2j7X65ex0Lxd00G1NJfkBC"
);

const MemberShip = () => {
  const token = localStorage.getItem("access-token");

  // Fetch the clientSecret from our backend
  const { data: clientSecret, isLoading } = useQuery({
    queryKey: ["paymentIntent"],
    queryFn: async () => {
      const res = await axios.post(
        "https://post-nest-server-side.vercel.app/payments/create-payment-intent",
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      return res.data.clientSecret;
    },
    enabled: !!token,
  });

  return (
    <div className="bg-[#F3F4FB] py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        {/* --- Header --- */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800">
            Upgrade to Gold Membership
          </h1>
          <p className="text-lg text-gray-500 mt-4 max-w-2xl mx-auto">
            Unlock unlimited posting and exclusive features to enhance your
            forum experience.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
          {/* --- Left Column: Plan Details --- */}
          <div className="space-y-8">
            {/* Free Plan Card */}
            <div className="bg-white p-8 rounded-xl border border-gray-200">
              <div className="flex items-center justify-between">
                <span className="bg-gray-200 text-gray-800 text-xs font-semibold px-3 py-1 rounded-full">
                  BRONZE
                </span>
                <p className="text-4xl font-bold text-gray-800">$0</p>
              </div>
              <h3 className="font-bold text-gray-800 text-xl mt-4">
                Free Plan
              </h3>
              <p className="text-gray-500 text-sm">Basic access to the forum</p>
              <ul className="mt-6 space-y-3 text-gray-600">
                <li className="flex items-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 text-green-500 mr-2"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Up to 5 posts
                </li>
                <li className="flex items-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 text-green-500 mr-2"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Comment on posts
                </li>
                <li className="flex items-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 text-green-500 mr-2"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Vote on posts
                </li>
                <li className="flex items-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 text-green-500 mr-2"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Bronze badge
                </li>
              </ul>
            </div>
            {/* Gold Plan Card */}
            <div className="bg-white p-8 rounded-xl border-2 border-amber-400 shadow-lg relative">
              <span className="absolute top-0 -translate-y-1/2 bg-amber-400 text-white text-xs font-bold px-3 py-1 rounded-full">
                RECOMMENDED
              </span>
              <h3 className="font-bold text-gray-800 text-xl">
                Gold Membership
              </h3>
              <p className="text-gray-500 text-sm">
                Everything in Free, plus premium features
              </p>
              <p className="text-4xl font-bold mt-4 text-gray-800">
                $9.99{" "}
                <span className="text-lg font-normal text-gray-500">
                  /month
                </span>
              </p>
              <ul className="mt-6 space-y-4 text-gray-700 font-semibold">
                <li className="flex items-center">
                  <span className="text-amber-500 mr-3">👑</span>Gold Badge
                </li>
                <li className="flex items-center">
                  <span className="text-amber-500 mr-3">⚡️</span>Unlimited
                  Posts
                </li>
                <li className="flex items-center">
                  <span className="text-amber-500 mr-3">🌟</span>Priority
                  Support
                </li>
                <li className="flex items-center">
                  <span className="text-amber-500 mr-3">✅</span>Early Access
                </li>
              </ul>
            </div>
          </div>

          {/* --- Right Column: Checkout --- */}
          <div className="bg-white p-8 rounded-xl shadow-lg">
            <h2 className="text-2xl font-bold text-gray-800">
              Ready to Upgrade?
            </h2>
            <p className="text-gray-500 mt-1">
              Join thousands of developers who have upgraded to Gold
            </p>
            <p className="text-5xl font-extrabold my-6 text-gray-800">
              $9.99{" "}
              <span className="text-lg font-medium text-gray-500">
                per month
              </span>
            </p>

            <div className="bg-green-50 text-green-800 p-4 rounded-lg border border-green-200 text-sm">
              <strong>Limited Time Offer:</strong> Get your first month for just
              $4.99! Save 50% on your first payment.
            </div>

            <div className="mt-6">
              {isLoading && <p>Loading payment form...</p>}
              {clientSecret && (
                <Elements options={{ clientSecret }} stripe={stripePromise}>
                  <CheckoutForm clientSecret={clientSecret} />
                </Elements>
              )}
            </div>
            <div className="text-xs text-gray-500 mt-4 text-center space-y-1">
              <p>✓ Secure payment processing</p>
              <p>✓ Cancel anytime</p>
              <p>✓ 30-day money-back guarantee</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MemberShip;
