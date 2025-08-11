import React, { useContext } from "react";
import { useParams, Link, useNavigate } from "react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useForm } from "react-hook-form";
import { AuthContext } from "../../context/AuthContext";
import {
  FacebookShareButton,
  FacebookIcon,
  WhatsappShareButton,
  WhatsappIcon,
} from "react-share";

// --- API fetching functions ---
const fetchPostById = async (id) => {
  const { data } = await axios.get(
    `https://post-nest-server-side.vercel.app/posts/${id}`
  );
  return data;
};

const fetchCommentsByPostId = async (id) => {
  const { data } = await axios.get(
    `https://post-nest-server-side.vercel.app/comments/${id}`
  );
  return data;
};

const postComment = async ({ commentText, postId, token }) => {
  const { data } = await axios.post(
    "https://post-nest-server-side.vercel.app/comments",
    { commentText, postId },
    { headers: { authorization: `Bearer ${token}` } }
  );
  return data;
};

// --- Reusable component for a single comment ---
const CommentCard = ({ comment }) => {
  const { commenterImage, commenterName, createdAt, commentText } = comment;
  const timeAgo = createdAt
    ? new Date(createdAt).toLocaleDateString()
    : "just now";
  return (
    <div className="flex items-start gap-3">
      <img
        src={commenterImage || `https://i.pravatar.cc/150?u=${commenterName}`}
        alt={commenterName}
        className="w-10 h-10 rounded-full object-cover"
      />
      <div className="bg-white p-3 rounded-lg flex-1 shadow-sm border border-gray-100">
        <p className="font-semibold text-gray-800">
          {commenterName}{" "}
          <span className="text-sm text-gray-500 font-normal">• {timeAgo}</span>
        </p>
        <p className="text-gray-600">{commentText}</p>
      </div>
    </div>
  );
};

const PostDetails = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const token = localStorage.getItem("access-token");
  const { register, handleSubmit, reset } = useForm();

  // --- Query for fetching the post details ---
  const {
    data: post,
    isLoading: isPostLoading,
    error: postError,
  } = useQuery({
    queryKey: ["post", id],
    queryFn: () => fetchPostById(id),
    enabled: !!id,
  });

  // --- Query for fetching the comments ---
  const { data: comments = [], isLoading: areCommentsLoading } = useQuery({
    queryKey: ["comments", id],
    queryFn: () => fetchCommentsByPostId(id),
    enabled: !!id,
  });

  // --- Mutation for submitting a new comment ---
  const { mutate, isPending } = useMutation({
    mutationFn: postComment,
    onSuccess: () => {
      // 1. Invalidate the comments for the current page (already there)
      queryClient.invalidateQueries({ queryKey: ["comments", id] });

      // 2. ALSO invalidate the main posts query for the homepage
      queryClient.invalidateQueries({ queryKey: ["posts"] });

      reset();
    },
    onError: (error) => {
      console.error("Error posting comment:", error);
    },
  });

  // --- Mutation for handling votes ---
  const voteMutation = useMutation({
    mutationFn: ({ voteType }) => {
      return axios.patch(
        `https://post-nest-server-side.vercel.app/posts/vote/${id}`,
        { voteType },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
    },
    onSuccess: () => {
      // Invalidate all queries related to posts to ensure UI consistency
      queryClient.invalidateQueries({ queryKey: ["post", id] });
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });

  // --- Event Handlers ---
  const handleVoteClick = (voteType) => {
    if (!user) {
      alert("Please log in to vote.");
      navigate("/login");
      return;
    }
    voteMutation.mutate({ voteType });
  };

  const onSubmitComment = (data) => {
    if (!user) {
      navigate("/login");
      return;
    }
    mutate({ commentText: data.commentText, postId: id, token });
  };

  if (isPostLoading)
    return <div className="text-center py-12">Loading post...</div>;
  if (postError)
    return (
      <div className="text-center py-12 text-red-500">
        Error: {postError.message}
      </div>
    );

  // --- Derived State for UI ---
  const voteDifference = (post?.upVote || 0) - (post?.downVote || 0);
  const userHasUpvoted = post?.upVotedBy?.includes(user?.email);
  const userHasDownvoted = post?.downVotedBy?.includes(user?.email);
  const shareUrl = window.location.href; // Get current page URL for sharing
  const timeAgo = post?.createdAt
    ? new Date(post.createdAt).toLocaleDateString()
    : "just now";

  return (
    <div className="bg-slate-50 min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-orange-500 font-semibold mb-4"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
              clipRule="evenodd"
            />
          </svg>
          Back to Posts
        </Link>

        {/* --- Main Post Display with Functional Buttons --- */}
        <div className="flex gap-4 bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="flex flex-col items-center gap-1 text-gray-500">
            <button
              onClick={() => handleVoteClick("upvote")}
              className={`p-1 rounded-full hover:bg-green-100 ${
                userHasUpvoted ? "text-green-600" : "text-gray-500"
              }`}
              disabled={voteMutation.isPending}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a.75.75 0 01-.75-.75V4.66L7.03 7.03a.75.75 0 01-1.06-1.06l3.5-3.5a.75.75 0 011.06 0l3.5 3.5a.75.75 0 01-1.06 1.06L10.75 4.66V17.25A.75.75 0 0110 18z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
            <span className="font-bold text-xl text-gray-800">
              {voteDifference}
            </span>
            <button
              onClick={() => handleVoteClick("downvote")}
              className={`p-1 rounded-full hover:bg-red-100 ${
                userHasDownvoted ? "text-red-600" : "text-gray-500"
              }`}
              disabled={voteMutation.isPending}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M10 2a.75.75 0 01.75.75v12.59l2.22-2.22a.75.75 0 111.06 1.06l-3.5 3.5a.75.75 0 01-1.06 0l-3.5-3.5a.75.75 0 111.06-1.06l2.22 2.22V2.75A.75.75 0 0110 2z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
              <img
                src={
                  post.authorImage ||
                  `https://i.pravatar.cc/150?u=${post.authorName}`
                }
                alt={post.authorName}
                className="w-6 h-6 rounded-full object-cover"
              />
              <span className="font-semibold text-gray-800">
                {post.authorName}
              </span>
              <span>•</span>
              <span>{timeAgo}</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              {post.postTitle}
            </h3>
            <p className="text-gray-600 mb-4">{post.postDescription}</p>
            <div className="flex flex-wrap gap-2 mb-4">
              {post.tags?.map((tag, index) => (
                <span
                  key={index}
                  className="bg-gray-100 text-gray-700 text-xs font-medium px-3 py-1 rounded-md"
                >
                  {tag}
                </span>
              ))}
            </div>
            <div className="flex items-center gap-4 text-sm text-gray-500 font-medium">
              <span>{comments.length} Comments</span>
              <div className="flex items-center gap-2">
                <span className="font-semibold">Share:</span>
                <FacebookShareButton url={shareUrl} quote={post.postTitle}>
                  <FacebookIcon size={32} round />
                </FacebookShareButton>
                <WhatsappShareButton url={shareUrl} title={post.postTitle}>
                  <WhatsappIcon size={32} round />
                </WhatsappShareButton>
              </div>
            </div>
          </div>
        </div>

        {/* Comment Form and List */}
        <div className="mt-8">
          <h3 className="text-2xl font-bold text-gray-800 mb-4">
            Comments ({comments.length})
          </h3>
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 mb-6">
            <form onSubmit={handleSubmit(onSubmitComment)}>
              <div className="flex items-start gap-3">
                <img
                  src={user?.photoURL || "https://i.pravatar.cc/150?u=guest"}
                  alt="Your avatar"
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div className="flex-1">
                  <textarea
                    {...register("commentText", { required: true })}
                    className="w-full p-2 border border-gray-200 rounded-md focus:ring-2 focus:ring-orange-500 focus:outline-none"
                    rows="3"
                    placeholder="Share your thoughts..."
                    disabled={!user}
                  ></textarea>
                  <div className="text-right mt-2">
                    <button
                      type="submit"
                      disabled={isPending || !user}
                      className="bg-orange-500 text-white font-semibold px-4 py-2 rounded-md hover:bg-orange-600 disabled:bg-gray-400"
                    >
                      {isPending ? "Posting..." : "Comment"}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>
          <div className="space-y-4">
            {areCommentsLoading ? (
              <p>Loading comments...</p>
            ) : (
              comments.map((comment) => (
                <CommentCard key={comment._id} comment={comment} />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostDetails;
