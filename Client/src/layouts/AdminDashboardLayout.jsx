import React from "react";
import { NavLink, Outlet } from "react-router";

const AdminDashboardLayout = () => {
  const adminNavLinks = [
    { to: "/admin/profile", label: "Admin Profile" },
    { to: "/admin/manage-users", label: "Manage Users" },
    { to: "/admin/reported-comments", label: "Reported Comments" },
    { to: "/admin/make-announcement", label: "Make Announcement" },
  ];

  return (
    <div className="flex bg-gray-900 text-white min-h-[calc(100vh-64px)]">
      {/* --- Sidebar --- */}
      <div className="w-72 bg-gray-800 shadow-lg p-6 flex flex-col">
        <h2 className="text-2xl font-bold mb-6">Admin Panel</h2>
        <ul className="space-y-2">
          {adminNavLinks.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                className={({ isActive }) =>
                  `block px-4 py-3 rounded-lg font-semibold ${
                    isActive ? "bg-orange-500 text-white" : "hover:bg-gray-700"
                  }`
                }
              >
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>
        <div className="border-t border-gray-700 my-6"></div>
        <NavLink
          to="/"
          className="block px-4 py-3 rounded-lg font-semibold hover:bg-gray-700"
        >
          Back to Home
        </NavLink>
      </div>

      {/* --- Main Content Area --- */}
      <div className="flex-1 p-10 bg-gray-100 text-gray-800">
        <Outlet />
      </div>
    </div>
  );
};

export default AdminDashboardLayout;
