import React from "react";
import { Outlet } from "react-router";
import Navbar from "../components/Navbar";
import axios from "axios";
import { useQuery } from "@tanstack/react-query";



const MainLayout = () => {
  const { data: announcements = [] } = useQuery ({
    queryKey: ["announcements"],
    queryFn: async () => {
      const { data } = await axios.get(
        "https://post-nest-server-side.vercel.app/announcements"
      );
      return data;
    },
  });
  return (
    <div>
      <header className="bg-white shadow-md p-4">
        <Navbar announcementCount={announcements.length} />
      </header>

      <main className="min-h-screen">
        <Outlet />
      </main>
    </div>
  );
};

export default MainLayout;
