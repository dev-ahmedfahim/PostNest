import React from "react";
import axios from "axios";
import { useQuery } from "@tanstack/react-query";
import AnnouncementCard from "./AnnouncementCard"; 

// --- Fetching function for announcements ---
const fetchAnnouncements = async () => {
  const { data } = await axios.get(
    "https://post-nest-server-side.vercel.app/announcements"
  );
  return data;
};

const Announcements = () => {
  // --- Use TanStack Query to fetch announcements ---
  const {
    data: announcements = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["announcements"],
    queryFn: fetchAnnouncements,
  });

  if (error) {
    console.error("Failed to fetch announcements:", error);
    return null;
  }

  // --- As per requirement, hide the section if there are no announcements ---
  if (!isLoading && announcements.length === 0) {
    return null;
  }

  return (
    <div className="bg-orange-50 p-6 rounded-lg shadow-sm border border-orange-100">
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6 text-orange-500"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path d="M10 2a6 6 0 00-6 6v3.586l-1.707 1.707A1 1 0 003 15h14a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
          </svg>
          <h3 className="text-lg font-bold text-gray-800">Announcements</h3>
        </div>
        <span className="bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded-full">
          {announcements.length}
        </span>
      </div>

      {/* --- List of Announcements --- */}
      <div className="space-y-4">
        {isLoading ? (
        
          <>
            <div className="h-16 bg-orange-100 rounded-md animate-pulse"></div>
            <div className="h-16 bg-orange-100 rounded-md animate-pulse"></div>
          </>
        ) : (
          announcements.map((announcement) => (
            <AnnouncementCard
              key={announcement._id}
              announcement={announcement}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default Announcements;
