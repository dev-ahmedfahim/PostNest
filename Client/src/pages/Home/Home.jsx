import React, { useState } from "react";
import axios from "axios";
import { useQuery } from "@tanstack/react-query";
import Banner from "./Banner";
import Announcements from "../../components/Announcement";
import PostCard from "../../components/PostCard";
import Pagination from "../../components/Pagination";
import TagsBrowser from "../../components/TagsBrowser"; // 1. Import the new component

const fetchPosts = async ({ queryKey }) => {
  const [_key, searchTerm, sortBy, currentPage] = queryKey;

  const params = {
    sort: sortBy,
    page: currentPage,
  };

  if (searchTerm) {
    params.tag = searchTerm;
  }

  const { data } = await axios.get(
    "https://post-nest-server-side.vercel.app/posts",
    { params }
  );
  return data;
};

const Home = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);

  const { data, isLoading, error } = useQuery({
    queryKey: ["posts", searchTerm, sortBy, currentPage],
    queryFn: fetchPosts,
  });

  const posts = data?.posts || [];
  const totalPages = data?.totalPages || 0;

  return (
    <div>
      <Banner onSearchSubmit={setSearchTerm} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* --- Left Sidebar --- */}
          <div className="lg:col-span-1 space-y-8">
            {/* 2. Replace the old div with the new component */}
            <TagsBrowser onTagClick={setSearchTerm} />
            <Announcements />
          </div>

          {/* --- Main Content --- */}
          <div className="lg:col-span-2">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-gray-800">Latest Posts</h2>
              <div className="flex gap-2">
                <button
                  onClick={() => setSortBy("newest")}
                  className={`${
                    sortBy === "newest"
                      ? "bg-orange-500 text-white"
                      : "bg-gray-200 text-gray-700"
                  } px-4 py-2 rounded-md text-sm font-medium`}
                >
                  Newest
                </button>
                <button
                  onClick={() => setSortBy("popular")}
                  className={`${
                    sortBy === "popular"
                      ? "bg-orange-500 text-white"
                      : "bg-gray-200 text-gray-700"
                  } px-4 py-2 rounded-md text-sm font-medium`}
                >
                  Popular
                </button>
              </div>
            </div>

            {isLoading && (
              <p className="text-center text-gray-500">Loading posts...</p>
            )}
            {error && (
              <p className="text-center text-red-500">Error: {error.message}</p>
            )}

            {!isLoading && !error && posts.length === 0 && (
              <p className="text-center text-gray-500">No posts found.</p>
            )}
            <div className="space-y-6">
              {posts.map((post) => (
                <PostCard key={post._id} post={post} />
              ))}
            </div>

            {totalPages > 1 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
