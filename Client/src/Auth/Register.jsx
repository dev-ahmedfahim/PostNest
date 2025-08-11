import React, { useContext, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import { AuthContext } from "../context/AuthContext";
import axios from "axios";

// --- ImgBB Configuration ---
const image_hosting_key = import.meta.env.VITE_IMGBB_API_KEY;
const image_hosting_api = `https://api.imgbb.com/1/upload?key=${image_hosting_key}`;

const Register = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm();
  const { createUser, updateUserProfile, googleSignIn } =
    useContext(AuthContext);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // --- The onSubmit function is now async to handle the image upload ---
  const onSubmit = async (data) => {
    setError("");

    if (data.password !== data.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      // --- 1. Upload image to ImgBB ---
      const imageFile = { image: data.photo[0] };
      const res = await axios.post(image_hosting_api, imageFile, {
        headers: {
          "content-type": "multipart/form-data",
        },
      });

      // Check if image upload was successful
      if (res.data.success) {
        const photoURL = res.data.data.display_url;

        // --- 2. Create user in Firebase ---
        const result = await createUser(data.email, data.password);

        // --- 3. Update Firebase profile with name AND new photoURL ---
        await updateUserProfile(data.fullName, photoURL);

        // --- 4. Save user to your MongoDB database ---
        const userInfo = {
          name: data.fullName,
          email: data.email,
          photoURL: photoURL, // Include the new photo URL
        };

        const backendRes = await axios.post(
          "https://post-nest-server-side.vercel.app/users",
          userInfo
        );

        if (
          backendRes.data.insertedId ||
          backendRes.data.message === "User already exists."
        ) {
          reset();
          navigate("/");
        }
      } else {
        setError("Image upload failed. Please try again.");
      }
    } catch (err) {
      console.error("Registration process failed:", err);
      setError(err.message);
    }
  };

  // --- Google Login Handler ---
  const handleGoogleSignIn = () => {
    setError("");
    googleSignIn()
      .then((result) => {
        const user = result.user;
        // IMPORTANT: You should also add logic here to save the Google user to your MongoDB database.
        const userInfo = {
          name: user.displayName,
          email: user.email,
          photoURL: user.photoURL,
        };
        axios
          .post("https://post-nest-server-side.vercel.app/users", userInfo)
          .then(() => navigate("/"));
      })
      .catch((err) => {
        console.error(err);
        setError(err.message);
      });
  };

  return (
    <div className="bg-slate-50 min-h-screen flex flex-col items-center justify-center p-4 font-sans">
      <header className="text-center mb-8">
        <div className="inline-block bg-orange-500 p-3 rounded-xl mb-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          </svg>
        </div>
        <h1 className="text-3xl font-bold text-gray-800">Join ForumNexus</h1>
        <p className="text-gray-500">Connect with developers worldwide</p>
      </header>

      <main className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <h2 className="text-2xl font-semibold text-gray-700 mb-2">Welcome</h2>
        <p className="text-gray-500 mb-6">Create a new account</p>

        <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-lg mb-6">
          <Link
            to="/login"
            className="py-2 rounded-md font-semibold transition-colors bg-transparent text-gray-500 hover:bg-slate-200 text-center"
          >
            Login
          </Link>
          <Link
            to="/register"
            className="py-2 rounded-md font-semibold transition-colors bg-white text-orange-500 shadow-sm text-center"
          >
            Register
          </Link>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Full Name
            </label>
            <input
              type="text"
              {...register("fullName", { required: "Full Name is required" })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-orange-500 focus:border-orange-500"
              placeholder="Enter your full name"
            />
            {errors.fullName && (
              <p className="text-red-500 text-xs mt-1">
                {errors.fullName.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Email
            </label>
            <input
              type="email"
              {...register("email", { required: "Email is required" })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-orange-500 focus:border-orange-500"
              placeholder="Enter your email"
            />
            {errors.email && (
              <p className="text-red-500 text-xs mt-1">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-600 mb-1">
              Profile Photo *
            </label>
            <input
              type="file"
              {...register("photo", { required: "Profile photo is required" })}
              className="w-full file-input file-input-bordered"
            />
            {errors.photo && (
              <p className="text-red-500 text-xs mt-1">
                {errors.photo.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Password
            </label>
            <input
              type="password"
              {...register("password", {
                required: "Password is required",
                minLength: {
                  value: 6,
                  message: "Password must be at least 6 characters",
                },
              })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-orange-500 focus:border-orange-500"
              placeholder="Create a password"
            />
            {errors.password && (
              <p className="text-red-500 text-xs mt-1">
                {errors.password.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Confirm Password
            </label>
            <input
              type="password"
              {...register("confirmPassword", {
                required: "Please confirm your password",
              })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-orange-500 focus:border-orange-500"
              placeholder="Confirm your password"
            />
            {errors.confirmPassword && (
              <p className="text-red-500 text-xs mt-1">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          {error && <p className="text-red-500 text-sm text-center">{error}</p>}

          <button
            type="submit"
            className="w-full bg-orange-500 text-white py-3 rounded-lg font-semibold hover:bg-orange-600 transition-colors"
          >
            Create Account
          </button>
        </form>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="bg-white px-2 text-gray-500">
              OR CONTINUE WITH
            </span>
          </div>
        </div>

        <div className="flex justify-center">
          <button
            onClick={handleGoogleSignIn}
            className="flex items-center justify-center gap-2 w-full border border-gray-300 py-2 px-4 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <svg className="w-5 h-5" viewBox="0 0 48 48">
              <path
                fill="#FFC107"
                d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"
              ></path>
              <path
                fill="#FF3D00"
                d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"
              ></path>
              <path
                fill="#4CAF50"
                d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"
              ></path>
              <path
                fill="#1976D2"
                d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571l6.19,5.238C42.012,36.49,44,30.638,44,24C44,22.659,43.862,21.35,43.611,20.083z"
              ></path>
            </svg>
            Sign up with Google
          </button>
        </div>
      </main>

      <footer className="text-center mt-8">
        <Link
          to="/"
          className="text-sm text-gray-500 hover:text-orange-500 transition-colors"
        >
          ← Back to Home
        </Link>
      </footer>
    </div>
  );
};

export default Register;
