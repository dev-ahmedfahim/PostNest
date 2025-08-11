import React, { useContext } from "react";
import { Link, useNavigate } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";
import { FacebookShareButton, FacebookIcon } from "react-share";


const formatTimeAgo = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now - date) / 1000);

  let interval = seconds / 31536000;
  if (interval > 1) {
    return Math.floor(interval) + " years ago";
  }
  interval = seconds / 2592000;
  if (interval > 1) {
    return Math.floor(interval) + " months ago";
  }
  interval = seconds / 86400;
  if (interval > 1) {
    return Math.floor(interval) + " days ago";
  }
  interval = seconds / 3600;
  if (interval > 1) {
    return Math.floor(interval) + " hours ago";
  }
  interval = seconds / 60;
  if (interval > 1) {
    return Math.floor(interval) + " minutes ago";
  }
  return Math.floor(seconds) + " seconds ago";
};

const PostCard = ({ post }) => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const token = localStorage.getItem("access-token");

  const {
    _id,
    authorImage,
    authorName,
    createdAt,
    postTitle,
    tags = [],
    upVote = 0,
    downVote = 0,
    commentsCount = 0,
    upVotedBy = [],
    downVotedBy = [],
  } = post;

  // --- Vote Mutation for the Card ---
  const voteMutation = useMutation({
    mutationFn: ({ voteType }) => {
      return axios.patch(
        `https://post-nest-server-side.vercel.app/posts/vote/${_id}`,
        { voteType },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
    },
    onSuccess: () => {
      // Invalidate the main posts query to refresh the list
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });

  const handleVoteClick = (voteType) => {
    if (!user) {
      alert("Please log in to vote.");
      navigate("/login");
      return;
    }
    voteMutation.mutate({ voteType });
  };

  const voteDifference = upVote - downVote;
  const timeAgo = createdAt ? formatTimeAgo(createdAt) : "just now";
  const userHasUpvoted = upVotedBy.includes(user?.email);
  const userHasDownvoted = downVotedBy.includes(user?.email);
  const shareUrl = `${window.location.origin}/post/${_id}`;

  return (
    <div className="flex gap-4 bg-white p-4 rounded-lg shadow-sm border border-gray-100">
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
            className="h-5 w-5"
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
        <span className="font-bold text-lg text-gray-800">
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
            className="h-5 w-5"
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
            src={authorImage || `https://i.pravatar.cc/150?u=${authorName}`}
            alt={authorName}
            className="w-6 h-6 rounded-full object-cover"
          />
          <span className="font-semibold text-gray-800">{authorName}</span>
          <span>•</span>
          <span>{timeAgo}</span>
        </div>

        <Link to={`/post/${_id}`}>
          <h2 className="text-xl font-bold text-gray-900 mb-1 leading-tight hover:text-orange-500 transition-colors">
            {postTitle}
          </h2>
        </Link>

        <div className="flex flex-wrap gap-2 my-3">
          {tags.map((tag, index) => (
            <span
              key={index}
              className="bg-gray-100 text-gray-700 text-xs font-medium px-3 py-1 rounded-md"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-4 text-sm text-gray-500 font-medium">
          <div className="flex items-center gap-1">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M18 5v8a2 2 0 01-2 2h-5l-5 4v-4H4a2 2 0 01-2-2V5a2 2 0 012-2h12a2 2 0 012 2zM7 8H5v2h2V8zm2 0h2v2H9V8zm6 0h-2v2h2V8z"
                clipRule="evenodd"
              />
            </svg>
            {commentsCount} comments
          </div>
          <FacebookShareButton url={shareUrl} quote={postTitle}>
            <div className="flex items-center gap-1 hover:text-orange-500">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path d="M15 8a3 3 0 10-2.977-2.63l-4.94 2.47a3 3 0 100 4.319l4.94 2.47a3 3 0 10.895-1.789l-4.94-2.47a3.027 3.027 0 000-.74l4.94-2.47C13.456 7.68 14.19 8 15 8z" />
              </svg>
              Share
            </div>
          </FacebookShareButton>
        </div>
      </div>
    </div>
  );
};

export default PostCard;
