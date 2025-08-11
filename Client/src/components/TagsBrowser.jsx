import React from "react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";

const TagsBrowser = ({ onTagClick }) => {
  // --- Fetch all available tags from the backend ---
  const { data: tags = [], isLoading } = useQuery({
    queryKey: ["tags"],
    queryFn: async () => {
      const { data } = await axios.get(
        "https://post-nest-server-side.vercel.app/tags"
      );
      return data;
    },
  });

  // --- Predefined color classes for tags ---
  const tagColors = [
    "bg-blue-100 text-blue-800",
    "bg-green-100 text-green-800",
    "bg-cyan-100 text-cyan-800",
    "bg-yellow-100 text-yellow-800",
    "bg-purple-100 text-purple-800",
    "bg-pink-100 text-pink-800",
    "bg-indigo-100 text-indigo-800",
    "bg-red-100 text-red-800",
  ];

  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-xl shadow-sm">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Browse by Tags</h3>
        <p>Loading tags...</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm">
      <h3 className="text-lg font-bold text-gray-800 mb-4">Browse by Tags</h3>
      <div className="flex flex-wrap gap-2">
        {tags.map((tag, index) => (
          <button
            key={tag._id}
            onClick={() => onTagClick(tag.name)}
            className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-transform transform hover:scale-105 ${
              tagColors[index % tagColors.length]
            }`}
          >
            {tag.name}
          </button>
        ))}
      </div>
    </div>
  );
};

export default TagsBrowser;
