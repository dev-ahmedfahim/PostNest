import React, { useContext, useState } from "react";
import { useForm } from "react-hook-form";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { AuthContext } from "../../context/AuthContext";
import { useNavigate } from "react-router";

// --- API Fetching Functions ---
const fetchUserProfile = async (token) => {
  const { data } = await axios.get("https://post-nest-server-side.vercel.app/users/profile", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
};

const fetchTags = async () => {
  const { data } = await axios.get("https://post-nest-server-side.vercel.app/tags");
  return data;
};

const createPost = async ({ postData, token }) => {
  const { data } = await axios.post("https://post-nest-server-side.vercel.app/posts", postData, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
};

const AddPost = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const token = localStorage.getItem("access-token");

  const { register, handleSubmit, reset } = useForm();
  const [selectedTags, setSelectedTags] = useState([]);

  // Fetch user profile to get post count and pre-fill data
  const { data: profile, isLoading: isProfileLoading } = useQuery({
    queryKey: ["userProfile", user?.email],
    queryFn: () => fetchUserProfile(token),
    enabled: !!user,
  });

  // Fetch available tags
  const { data: availableTags = [], isLoading: areTagsLoading } = useQuery({
    queryKey: ["tags"],
    queryFn: fetchTags,
  });

  // Mutation for creating a post
  const { mutate, isPending } = useMutation({
    mutationFn: createPost,
    onSuccess: () => {
      alert("Post created successfully!");
      // Invalidate queries to refetch data and update post count
      queryClient.invalidateQueries({ queryKey: ["userProfile"] });
      reset();
      setSelectedTags([]);
      navigate("/dashboard/my-posts");
    },
    onError: (error) => {
      alert(`Error: ${error.message}`);
    },
  });

  const handleTagClick = (tagName) => {
    if (selectedTags.includes(tagName)) {
      setSelectedTags(selectedTags.filter((t) => t !== tagName));
    } else {
      setSelectedTags([...selectedTags, tagName]);
    }
  };

  const onSubmit = (data) => {
    const postData = {
      postTitle: data.postTitle,
      postDescription: data.postDescription,
      tags: selectedTags,
    };
    mutate({ postData, token });
  };

  if (isProfileLoading || areTagsLoading) {
    return <p>Loading...</p>;
  }

  // --- Conditional Rendering based on post count ---
  const isMember = profile?.badge === "Gold";
  const postLimit = 5;
  const canPost = isMember || profile?.postCount < postLimit;

  if (!canPost) {
    return (
      <div className="text-center p-10 bg-white rounded-lg shadow-sm">
        <h2 className="text-3xl font-bold text-gray-800">
          You've Reached Your Post Limit
        </h2>
        <p className="mt-4 text-gray-600">
          Bronze members can create up to 5 posts. To create unlimited posts,
          please upgrade your membership.
        </p>
        <button
          onClick={() => navigate("/membership")} // Assuming you have a membership page
          className="mt-6 bg-orange-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-orange-600 transition-colors"
        >
          Upgrade to Gold
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white p-8 rounded-xl shadow-sm">
      <h2 className="text-3xl font-bold text-gray-800">Create New Post</h2>
      <p className="text-gray-500 mt-1">
        Share your knowledge with the community
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700">
              Author Name
            </label>
            <input
              type="text"
              defaultValue={profile?.name}
              disabled
              className="mt-1 block w-full px-4 py-2 bg-gray-100 border border-gray-300 rounded-md shadow-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700">
              Author Email
            </label>
            <input
              type="email"
              defaultValue={profile?.email}
              disabled
              className="mt-1 block w-full px-4 py-2 bg-gray-100 border border-gray-300 rounded-md shadow-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700">
            Post Title *
          </label>
          <input
            type="text"
            {...register("postTitle", { required: true })}
            className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-orange-500 focus:border-orange-500"
            placeholder="Enter an engaging title"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700">
            Post Description *
          </label>
          <textarea
            {...register("postDescription", { required: true })}
            rows="6"
            className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-orange-500 focus:border-orange-500"
            placeholder="Write your post content here..."
          ></textarea>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700">
            Tags *
          </label>
          <p className="text-xs text-gray-500">
            Select relevant tags to help others find your post
          </p>
          <div className="flex flex-wrap gap-2 mt-2">
            {availableTags.map((tag) => (
              <button
                type="button"
                key={tag._id}
                onClick={() => handleTagClick(tag.name)}
                className={`px-3 py-1 rounded-full text-sm font-medium border ${
                  selectedTags.includes(tag.name)
                    ? "bg-orange-500 text-white border-orange-500"
                    : "bg-white text-gray-600 border-gray-300 hover:bg-gray-100"
                }`}
              >
                {tag.name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700">
              Initial Upvotes
            </label>
            <input
              type="number"
              value="0"
              disabled
              className="mt-1 block w-full px-4 py-2 bg-gray-100 border border-gray-300 rounded-md shadow-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700">
              Initial Downvotes
            </label>
            <input
              type="number"
              value="0"
              disabled
              className="mt-1 block w-full px-4 py-2 bg-gray-100 border border-gray-300 rounded-md shadow-sm"
            />
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <button
            type="submit"
            disabled={isPending}
            className="bg-orange-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-orange-600 disabled:bg-gray-400"
          >
            {isPending ? "Creating..." : "Create Post"}
          </button>
          <button
            type="button"
            onClick={() => reset()}
            className="font-semibold text-gray-600"
          >
            Cancel
          </button>
        </div>
      </form>
      {/* Posts Remaining Banner */}
      <div className="mt-8 p-4 bg-orange-50 border-l-4 border-orange-400 flex justify-between items-center rounded-r-lg">
        <div>
          <p className="font-bold text-orange-800">
            Posts remaining: {postLimit - (profile?.postCount || 0)}/{postLimit}
          </p>
          <p className="text-sm text-orange-700">
            Upgrade to Gold for unlimited posting.
          </p>
        </div>
        <button
          onClick={() => navigate("/membership")}
          className="bg-orange-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-orange-600"
        >
          Upgrade
        </button>
      </div>
    </div>
  );
};

export default AddPost;
