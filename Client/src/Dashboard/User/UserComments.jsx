import React, { useState, useContext } from "react";
import { useParams } from "react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { AuthContext } from "../../context/AuthContext";

// --- Data Fetching Functions ---
const fetchPostById = async (postId) => {
  const { data } = await axios.get(`https://post-nest-server-side.vercel.app/posts/${postId}`);
  return data;
};

const fetchCommentsForPost = async (postId) => {
  const { data } = await axios.get(`https://post-nest-server-side.vercel.app/comments/${postId}`);
  return data;
};

const UserComments = () => {
  const { postId } = useParams();
  const { user } = useContext(AuthContext);
  const token = localStorage.getItem("access-token");

  // State to manage feedback selections, reported status, and the modal
  const [reports, setReports] = useState({});
  const [modalContent, setModalContent] = useState("");

  // --- Fetch the Post Details (for the title) ---
  const { data: post, isLoading: isPostLoading } = useQuery({
    queryKey: ["post", postId],
    queryFn: () => fetchPostById(postId),
  });

  // --- Fetch the Comments for the Post ---
  const { data: comments = [], isLoading: areCommentsLoading } = useQuery({
    queryKey: ["comments", postId],
    queryFn: () => fetchCommentsForPost(postId),
  });

  // --- Mutation for submitting a report ---
  const reportMutation = useMutation({
    mutationFn: (reportData) => {
      return axios.post("https://post-nest-server-side.vercel.app/reports", reportData, {
        headers: { Authorization: `Bearer ${token}` },
      });
    },
    onSuccess: (data, variables) => {
      alert("Comment reported successfully.");
      // Update the UI state to show this comment has been reported
      setReports((prev) => ({
        ...prev,
        [variables.commentId]: { ...prev[variables.commentId], reported: true },
      }));
    },
    onError: (error) => {
      alert(`Error: ${error.response?.data?.message || error.message}`);
    },
  });

  // --- Event Handlers ---
  const handleFeedbackChange = (commentId, feedback) => {
    setReports((prev) => ({
      ...prev,
      [commentId]: { feedback, reported: prev[commentId]?.reported || false },
    }));
  };

  const handleReport = (commentId) => {
    const reportData = {
      commentId: commentId,
      feedback: reports[commentId].feedback,
    };
    reportMutation.mutate(reportData);
  };

  if (isPostLoading || areCommentsLoading) {
    return <p>Loading comments...</p>;
  }

  return (
    <div className="space-y-8">
      <h2 className="text-3xl font-bold">
        Comments for: <span className="text-orange-500">{post?.postTitle}</span>
      </h2>

      {/* --- Comments Table --- */}
      <div className="bg-white p-6 rounded-xl shadow-sm">
        <div className="overflow-x-auto">
          <table className="table w-full">
            <thead className="text-gray-700">
              <tr>
                <th>Commenter Email</th>
                <th>Comment Text</th>
                <th>Feedback</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {comments.map((comment) => {
                const reportInfo = reports[comment._id] || {};
                const isReportEnabled =
                  reportInfo.feedback && !reportInfo.reported;

                return (
                  <tr key={comment._id} className="hover">
                    <td>{comment.commenterEmail}</td>
                    <td>
                      {comment.commentText.length > 20 ? (
                        <>
                          {`${comment.commentText.substring(0, 20)}... `}
                          <button
                            onClick={() => setModalContent(comment.commentText)}
                            className="text-blue-500 hover:underline text-xs font-semibold"
                          >
                            Read More
                          </button>
                        </>
                      ) : (
                        comment.commentText
                      )}
                    </td>
                    <td>
                      <select
                        className="select select-bordered select-sm w-full max-w-xs"
                        onChange={(e) =>
                          handleFeedbackChange(comment._id, e.target.value)
                        }
                        disabled={reportInfo.reported}
                        value={reportInfo.feedback || ""}
                      >
                        <option value="">Select Feedback</option>
                        <option value="Inappropriate">Inappropriate</option>
                        <option value="Spam">Spam</option>
                        <option value="Harassment">Harassment</option>
                      </select>
                    </td>
                    <td>
                      <button
                        className="btn btn-warning btn-sm"
                        disabled={!isReportEnabled}
                        onClick={() => handleReport(comment._id)}
                      >
                        {reportInfo.reported ? "Reported" : "Report"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* --- "Read More" Modal --- */}
      {modalContent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-lg shadow-xl max-w-md w-full m-4">
            <h3 className="text-xl font-bold mb-4">Full Comment</h3>
            <p className="text-gray-700 mb-6 whitespace-pre-wrap">
              {modalContent}
            </p>
            <div className="text-right">
              <button onClick={() => setModalContent("")} className="btn">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserComments;
