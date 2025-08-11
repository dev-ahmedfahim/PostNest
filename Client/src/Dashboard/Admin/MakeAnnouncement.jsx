import React, { useContext } from "react";
import { useForm } from "react-hook-form";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { AuthContext } from "../../context/AuthContext";

const MakeAnnouncement = () => {
  const { user } = useContext(AuthContext);
  const queryClient = useQueryClient();
  const token = localStorage.getItem("access-token");
  const { register, handleSubmit, reset } = useForm();

  // --- Fetch Admin Profile to pre-fill author info ---
  const { data: profile, isLoading } = useQuery({
    queryKey: ["userProfile", user?.email],
    queryFn: async () => {
      const { data } = await axios.get("https://post-nest-server-side.vercel.app/users/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });
      return data;
    },
    enabled: !!user,
  });

  // --- Mutation for creating an announcement ---
  const { mutate, isPending } = useMutation({
    mutationFn: (announcementData) => {
      return axios.post(
        "https://post-nest-server-side.vercel.app/announcements",
        announcementData,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
    },
    onSuccess: () => {
      alert("Announcement created successfully!");
      // Invalidate announcements query so homepage will be updated
      queryClient.invalidateQueries({ queryKey: ["announcements"] });
      reset();
    },
    onError: (error) => {
      alert(`Error: ${error.response?.data?.message || error.message}`);
    },
  });

  const onSubmit = (data) => {
    const announcementData = {
      title: data.title,
      description: data.description,
    };
    mutate(announcementData);
  };

  if (isLoading) {
    return <p>Loading admin info...</p>;
  }

  return (
    <div className="bg-white p-8 rounded-xl shadow-sm">
      <h2 className="text-3xl font-bold text-gray-800">
        Make a New Announcement
      </h2>
      <p className="text-gray-500 mt-1">
        Share important updates with the entire community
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
            Announcement Title *
          </label>
          <input
            type="text"
            {...register("title", { required: true })}
            className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-orange-500 focus:border-orange-500"
            placeholder="Enter the title of the announcement"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700">
            Description *
          </label>
          <textarea
            {...register("description", { required: true })}
            rows="6"
            className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-orange-500 focus:border-orange-500"
            placeholder="Write the announcement details here..."
          ></textarea>
        </div>

        <div className="flex items-center space-x-4">
          <button
            type="submit"
            disabled={isPending}
            className="bg-orange-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-orange-600 disabled:bg-gray-400"
          >
            {isPending ? "Publishing..." : "Publish Announcement"}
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
    </div>
  );
};

export default MakeAnnouncement;
