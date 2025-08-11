import React, { useContext } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { AuthContext } from "../../context/AuthContext";
import { Link } from "react-router";

const MyPosts = () => {
  const { user } = useContext(AuthContext);
  const queryClient = useQueryClient();
  const token = localStorage.getItem("access-token");

  // --- Data Fetching ---
  const fetchMyPosts = async () => {
    const { data } = await axios.get("https://post-nest-server-side.vercel.app/posts/my-posts", {
      headers: { Authorization: `Bearer ${token}` },
    });
    return data;
  };

  const {
    data: posts = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["myPosts", user?.email],
    queryFn: fetchMyPosts,
    enabled: !!user,
  });

  // --- Deletion Mutation ---
  const deletePostMutation = useMutation({
    mutationFn: (postId) => {
      return axios.delete(`https://post-nest-server-side.vercel.app/posts/${postId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
    },
    onSuccess: () => {
      alert("Post deleted successfully!");
      // Refetch the posts list after a successful deletion
      queryClient.invalidateQueries({ queryKey: ["myPosts"] });
      queryClient.invalidateQueries({ queryKey: ["userProfile"] }); // Also update profile post count
    },
    onError: (error) => {
      alert(`Error deleting post: ${error.message}`);
    },
  });

  // --- Visibility Mutation ---
  const visibilityMutation = useMutation({
    mutationFn: ({ postId, newVisibility }) => {
      return axios.patch(
        `https://post-nest-server-side.vercel.app/posts/visibility/${postId}`,
        { visibility: newVisibility },
        { headers: { Authorization: `Bearer ${token}` } }
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myPosts"] });
    },
  });

  const handleVisibilityToggle = (post) => {
    const newVisibility = post.visibility === "public" ? "private" : "public";
    visibilityMutation.mutate({ postId: post._id, newVisibility });
  };

  const handleDelete = (postId) => {
    if (
      window.confirm(
        "Are you sure you want to delete this post? This action cannot be undone."
      )
    ) {
      deletePostMutation.mutate(postId);
    }
  };

  if (isLoading) return <p>Loading your posts...</p>;
  if (error) return <p>Error: {error.message}</p>;

  return (
    <div className="space-y-8">
      <h2 className="text-3xl font-bold">My Posts ({posts.length})</h2>

      <div className="bg-white p-6 rounded-xl shadow-sm">
        <div className="overflow-x-auto">
          <table className="table w-full">
            <thead className="text-gray-700">
              <tr>
                <th>Post Title</th>
                <th>Votes</th>
                <th>Visibility</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post._id} className="hover">
                  <td>{post.postTitle}</td>
                  <td>{post.voteDifference}</td>
                  <td>
                    <button
                      onClick={() => handleVisibilityToggle(post)}
                      className={`btn btn-xs ${
                        post.visibility === "public"
                          ? "btn-success"
                          : "btn-warning"
                      }`}
                      disabled={
                        visibilityMutation.isPending &&
                        visibilityMutation.variables?.postId === post._id
                      }
                    >
                      {visibilityMutation.isPending &&
                      visibilityMutation.variables?.postId === post._id
                        ? "..."
                        : post.visibility}
                    </button>
                  </td>
                  <td className="flex items-center space-x-2">
                    <Link to={`/dashboard/comments/${post._id}`}>
                      <button className="btn btn-ghost btn-sm">Comments</button>
                    </Link>
                    <button
                      onClick={() => handleDelete(post._id)}
                      className="btn btn-error btn-sm text-white"
                      disabled={
                        deletePostMutation.isPending &&
                        deletePostMutation.variables === post._id
                      }
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {posts.length === 0 && (
                <tr>
                  <td colSpan="5" className="text-center py-4">
                    You haven't created any posts yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MyPosts;
