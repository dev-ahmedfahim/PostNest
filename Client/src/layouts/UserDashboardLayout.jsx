import React, { useContext } from "react";
import { NavLink, Outlet } from "react-router";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";

const UserDashboardLayout = () => {
  const { user, loading } = useContext(AuthContext);

  const fetchUserProfile = async () => {
    const token = localStorage.getItem("access-token");
    const { data } = await axios.get(
      "https://post-nest-server-side.vercel.app/users/profile",
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return data;
  };

  const { data: profile } = useQuery({
    queryKey: ["userProfile", user?.email],
    queryFn: fetchUserProfile,
    enabled: !loading && !!user,
  });

  const navLinks = [
    {
      to: "/dashboard/my-profile",
      label: "My Profile",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
            clipRule="evenodd"
          />
        </svg>
      ),
    },
    {
      to: "/dashboard/add-post",
      label: "Add Post",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
            clipRule="evenodd"
          />
        </svg>
      ),
    },
    {
      to: "/dashboard/my-posts",
      label: "My Posts",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM2 11a2 2 0 012-2h12a2 2 0 012 2v4a2 2 0 01-2 2H4a2 2 0 01-2-2v-4z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="flex bg-[#F3F4FB] min-h-[calc(100vh-64px)]">
      {" "}
      {/* Adjust min-height for navbar */}
      {/* --- Sidebar --- */}
      <div className="w-80 bg-white shadow-md p-6 flex flex-col">
        <div className="flex flex-col items-center text-center p-4">
          <img
            src={profile?.photoURL || user?.photoURL}
            alt={profile?.name}
            className="w-24 h-24 rounded-full"
          />
          <h3 className="mt-4 text-xl font-bold text-gray-800">
            {profile?.name}
          </h3>
          <p className="text-gray-500 text-sm">{profile?.email}</p>
          <div className="mt-4 flex items-center bg-amber-100 text-amber-800 text-sm font-semibold px-4 py-2 rounded-lg">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 mr-2"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            {profile?.badge} Member
          </div>
        </div>

        <ul className="space-y-2 mt-6">
          {navLinks.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-4 py-3 rounded-lg font-semibold ${
                    isActive
                      ? "bg-orange-500 text-white"
                      : "hover:bg-gray-100 text-gray-700"
                  }`
                }
              >
                {link.icon}
                <span>{link.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="mt-auto border-t pt-6 text-center space-y-4">
          <p className="text-gray-600">Posts: {profile?.postCount || 0}/5</p>
          <button className="w-full bg-orange-500 text-white font-bold py-3 rounded-lg hover:bg-orange-600 transition-colors flex items-center justify-center space-x-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M5 3a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2V5a2 2 0 00-2-2H5zm11 12H4a1 1 0 01-1-1V6a1 1 0 011-1h12a1 1 0 011 1v8a1 1 0 01-1 1z"
                clipRule="evenodd"
              />
            </svg>
            <span>Upgrade to Gold</span>
          </button>
        </div>
      </div>
      <div className="flex-1 p-10">
        <Outlet />
      </div>
    </div>
  );
};

export default UserDashboardLayout;
