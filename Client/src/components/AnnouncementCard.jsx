import React from "react";

// --- Helper function to format time difference ---
const formatTimeAgo = (dateString) => {
  if (!dateString) return "just now";
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now - date) / 1000);

  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + " years ago";
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + " months ago";
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + " days ago";
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + " hours ago";
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + " minutes ago";
  return Math.floor(seconds) + " seconds ago";
};

const AnnouncementCard = ({ announcement }) => {
  // Destructure announcement data with fallbacks
  const {
    authorImage = "",
    authorName = "Admin",
    title = "No Title",
    description = "",
    createdAt,
  } = announcement;

  const timeAgo = formatTimeAgo(createdAt);

  // Truncate the description to a certain length
  const shortDescription =
    description.length > 60
      ? description.substring(0, 60) + "..."
      : description;

  return (
    <div className="flex items-start gap-3">
      <img
        src={authorImage || `https://i.pravatar.cc/150?u=admin`}
        alt={authorName}
        className="w-10 h-10 rounded-full object-cover mt-1"
        onError={(e) => {
          e.target.onerror = null;
          e.target.src = `https://i.pravatar.cc/150?u=admin`;
        }}
      />
      <div className="flex-1">
        <div className="flex justify-between items-start">
          <h4 className="font-bold text-gray-800 leading-tight">{title}</h4>
          <span className="text-xs text-gray-400 flex-shrink-0 ml-2">
            {timeAgo}
          </span>
        </div>
        <p className="text-sm text-gray-600">{shortDescription}</p>
      </div>
    </div>
  );
};

export default AnnouncementCard;
