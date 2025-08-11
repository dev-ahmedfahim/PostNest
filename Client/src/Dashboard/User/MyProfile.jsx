import React, { useContext, useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AuthContext } from "../../context/AuthContext";
import axios from "axios";
import { Link } from "react-router";
import { useForm } from "react-hook-form";

// A simple Icon component for stats cards
const StatCard = ({ icon, label, value, color }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm flex items-center space-x-4">
    <div className={`bg-${color}-100 p-4 rounded-lg`}>{icon}</div>
    <div>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
      <p className="text-gray-500">{label}</p>
    </div>
  </div>
);

const MyProfile = () => {
  const { user, loading } = useContext(AuthContext);
  const queryClient = useQueryClient();
  const token = localStorage.getItem("access-token");

  // --- State and Form setup for "About Me" ---
  const [isEditing, setIsEditing] = useState(false);
  const { register, handleSubmit, setValue } = useForm();

  // --- Data Fetching ---
  const fetchUserProfile = async () => {
    const { data } = await axios.get("https://post-nest-server-side.vercel.app/users/profile", {
      headers: { Authorization: `Bearer ${token}` },
    });
    return data;
  };

  const {
    data: profile,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["userProfile", user?.email],
    queryFn: fetchUserProfile,
    enabled: !loading && !!user,
  });

  // --- Set form value when profile data loads ---
  useEffect(() => {
    if (profile?.aboutMe) {
      setValue("aboutMe", profile.aboutMe);
    }
  }, [profile, setValue]);

  // --- Mutation for updating the profile ---
  const updateProfileMutation = useMutation({
    mutationFn: (aboutMeData) => {
      return axios.patch("https://post-nest-server-side.vercel.app/users/profile", aboutMeData, {
        headers: { Authorization: `Bearer ${token}` },
      });
    },
    onSuccess: () => {
      alert("Profile updated successfully!");
      queryClient.invalidateQueries({ queryKey: ["userProfile"] });
      setIsEditing(false); // Close the edit form
    },
    onError: (error) => {
      alert(`Error: ${error.message}`);
    },
  });

  const onAboutMeSubmit = (data) => {
    updateProfileMutation.mutate({ aboutMe: data.aboutMe });
  };

  if (isLoading)
    return (
      <div className="text-center">
        <span className="loading loading-lg"></span>
      </div>
    );
  if (error) return <p>Error loading profile: {error.message}</p>;

  const memberSince = profile?.createdAt
    ? new Date(profile.createdAt).toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      })
    : "N/A";

  return (
    <div className="space-y-8">
      {/* Main Profile Card */}
      <div className="bg-white p-8 rounded-xl shadow-sm">
        <h3 className="text-2xl font-bold text-gray-800">My Profile</h3>
        <p className="text-gray-500 mt-1">
          Manage your profile and view your activity summary
        </p>

        <div className="mt-6 border-t pt-6">
          <div className="flex items-center space-x-4">
            <img
              src={profile?.photoURL || user?.photoURL}
              alt={profile?.name}
              className="w-16 h-16 rounded-full"
            />
            <div>
              <h4 className="text-xl font-bold">{profile?.name}</h4>
              <p className="text-gray-500">{profile?.email}</p>
            </div>
          </div>
          <div className="mt-6">
            <h5 className="font-bold text-gray-700">My Badges</h5>
            <div className="mt-2 flex items-center bg-amber-100 text-amber-800 text-sm font-semibold px-4 py-2 rounded-lg w-fit">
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
          <div className="mt-6 flex justify-between items-start">
            <div>
              <h5 className="font-bold text-gray-700">About Me</h5>
              {!isEditing ? (
                <p className="text-gray-600 mt-2 max-w-xl">
                  {profile?.aboutMe ||
                    "You haven't added an 'About Me' section yet."}
                </p>
              ) : (
                <form
                  onSubmit={handleSubmit(onAboutMeSubmit)}
                  className="mt-2 w-full"
                >
                  <textarea
                    {...register("aboutMe")}
                    className="textarea textarea-bordered w-full max-w-xl"
                    rows="4"
                    placeholder="Tell the community something about yourself..."
                  ></textarea>
                  <div className="flex gap-2 mt-2">
                    <button
                      type="submit"
                      className="btn btn-primary btn-sm"
                      disabled={updateProfileMutation.isPending}
                    >
                      {updateProfileMutation.isPending
                        ? "Saving..."
                        : "Save Changes"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="btn btn-ghost btn-sm"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="border rounded-lg px-4 py-2 font-semibold text-gray-700 hover:bg-gray-100 flex items-center space-x-2"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L16.732 3.732z"
                  />
                </svg>
                <span>Edit</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          value={profile?.postCount}
          label="Total Posts"
          color="blue"
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6 text-blue-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          }
        />
        <StatCard
          value={profile?.commentsCount}
          label="Total Comments"
          color="green"
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6 text-green-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
          }
        />
        <StatCard
          value={profile?.totalVotesReceived}
          label="Total Votes"
          color="purple"
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6 text-purple-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 18.331v-5.447c0-.828.672-1.5 1.5-1.5h2.5a2 2 0 012 2v2.447l.426.213A2 2 0 0014 12.331V10z"
              />
            </svg>
          }
        />
        <StatCard
          value={memberSince}
          label="Member Since"
          color="orange"
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6 text-orange-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          }
        />
      </div>

      {/* Recent Posts */}
      <div className="mt-8 bg-white p-8 rounded-xl shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-2xl font-bold text-gray-800">My Recent Posts</h3>
          <Link
            to="/dashboard/my-posts"
            className="font-semibold text-gray-600 hover:text-orange-500"
          >
            View All
          </Link>
        </div>
        <div className="space-y-4">
          {profile?.recentPosts?.map((post) => (
            <div
              key={post._id}
              className="border-t pt-4 first:border-t-0 first:pt-0"
            >
              <Link
                to={`/post/${post._id}`}
                className="font-bold text-lg text-gray-800 hover:text-orange-500"
              >
                {post.postTitle}
              </Link>
              <div className="flex justify-between items-center mt-2">
                <div className="flex space-x-4 text-sm text-gray-500">
                  <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                  <span>{post.voteDifference} votes</span>
                </div>
                <div className="flex space-x-2">
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded-full font-medium"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
          {profile?.recentPosts?.length === 0 && (
            <p className="text-center text-gray-500 py-4">
              You have not created any posts yet.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyProfile;
