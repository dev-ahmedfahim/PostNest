import { createBrowserRouter, Navigate } from "react-router";
import Home from "../pages/Home/Home";
import Login from "../Auth/Login";
import Register from "../Auth/Register";
import MainLayout from "../layouts/MainLayout";
import PostDetails from "../pages/Home/PostDetails";
import PrivateRoute from "./PrivateRoute";
import UserDashboardLayout from "../layouts/UserDashboardLayout";
import MyProfile from "../Dashboard/User/MyProfile";
import AddPost from "../Dashboard/User/AddPost";
import MyPosts from "../Dashboard/User/MyPosts";
import UserComments from "../Dashboard/User/UserComments";
import AdminRoute from "./AdminRoute";
import AdminDashboardLayout from "../layouts/AdminDashboardLayout";
import AdminProfile from "../Dashboard/Admin/AdminProfile";
import ManageUsers from "../Dashboard/Admin/ManageUsers";
import ReportedComments from "../Dashboard/Admin/ReportedComments";
import MakeAnnouncement from "../Dashboard/Admin/MakeAnnouncement";
import MemberShip from "../MemberShip/MemberShip";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    children: [
      {
        path: "/",
        element: <Home />,
      },
      {
        path: "/post/:id",
        element: <PostDetails />,
      },
      {
        path: "/membership",
        element: (
          <PrivateRoute>
            <MemberShip/>
          </PrivateRoute>
        ),
      },
      // --- The Dashboard is now a child of MainLayout ---
      {
        path: "/dashboard",
        element: (
          <PrivateRoute>
            <UserDashboardLayout />
          </PrivateRoute>
        ),
        children: [
          {
            index: true,
            element: <Navigate to="/dashboard/my-profile" replace />,
          },
          {
            path: "my-profile",
            element: <MyProfile />,
          },
          {
            path: "add-post",
            element: <AddPost />,
          },
          {
            path: "my-posts",
            element: <MyPosts />,
          },
          {
            path: "comments/:postId",
            element: <UserComments />,
          },
        ],
      },
      {
        path: "/admin",
        element: (
          <AdminRoute>
            <AdminDashboardLayout />
          </AdminRoute>
        ),
        children: [
          {
            index: true,
            element: <Navigate to="/admin/profile" replace />,
          },
          {
            path: "profile",
            element: <AdminProfile />,
          },
          {
            path: "manage-users",
            element: <ManageUsers />,
          },
          {
            path: "reported-comments",
            element: <ReportedComments />,
          },
          {
            path: "make-announcement",
            element: <MakeAnnouncement />,
          },
        ],
      },
    ],
  },
  // --- Auth routes are separate as they don't need the MainLayout ---
  { path: "/login", element: <Login /> },
  { path: "/register", element: <Register /> },
]);
