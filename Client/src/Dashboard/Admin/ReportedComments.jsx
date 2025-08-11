import React, { useContext } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { AuthContext } from "../../context/AuthContext";

const ReportedComments = () => {
  const { user } = useContext(AuthContext);
  const queryClient = useQueryClient();
  const token = localStorage.getItem("access-token");

  // --- Fetch all pending reports ---
  const { data: reports = [], isLoading } = useQuery({
    queryKey: ["reports"],
    queryFn: async () => {
      const { data } = await axios.get("https://post-nest-server-side.vercel.app/reports", {
        headers: { Authorization: `Bearer ${token}` },
      });
      return data;
    },
    enabled: !!user,
  });

  // --- Fully implemented mutation for dismissing a report ---
  const resolveReportMutation = useMutation({
    mutationFn: (reportId) => {
      return axios.patch(
        `https://post-nest-server-side.vercel.app/reports/${reportId}`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
    },
    onSuccess: () => {
      alert("Report has been dismissed.");
      // This is the key: refetch the reports list after success
      queryClient.invalidateQueries({ queryKey: ["reports"] });
    },
  });

  // --- Fully implemented mutation for deleting a comment ---
  const deleteCommentMutation = useMutation({
    mutationFn: (commentId) => {
      return axios.delete(`https://post-nest-server-side.vercel.app/comments/admin/${commentId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
    },
    onSuccess: () => {
      alert("Comment has been deleted.");
      // This also refetches the reports list
      queryClient.invalidateQueries({ queryKey: ["reports"] });
    },
  });

  const handleDismiss = (reportId) => {
    resolveReportMutation.mutate(reportId);
  };

  const handleDeleteComment = (commentId, reportId) => {
    if (
      window.confirm(
        "Are you sure you want to delete this comment? This cannot be undone."
      )
    ) {
      deleteCommentMutation.mutate(commentId);
      // We also mark the original report as resolved
      resolveReportMutation.mutate(reportId);
    }
  };

  if (isLoading) return <p>Loading reports...</p>;

  return (
    <div className="space-y-8">
      <h2 className="text-3xl font-bold">Reported Comments</h2>
      <div className="bg-white p-6 rounded-xl shadow-sm">
        <div className="overflow-x-auto">
          <table className="table w-full">
            <thead className="text-gray-700">
              <tr>
                <th>Comment Text</th>
                <th>Feedback</th>
                <th>Reported By</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((report) => (
                <tr key={report._id}>
                  <td className="max-w-xs truncate" title={report.commentText}>
                    {report.commentText}
                  </td>
                  <td>
                    <span className="badge badge-warning font-semibold">
                      {report.feedback}
                    </span>
                  </td>
                  <td>{report.reportedByEmail}</td>
                  <td className="space-x-2">
                    <button
                      onClick={() =>
                        handleDeleteComment(report.commentId, report._id)
                      }
                      className="btn btn-error btn-sm text-white"
                      disabled={
                        deleteCommentMutation.isPending ||
                        resolveReportMutation.isPending
                      }
                    >
                      Delete Comment
                    </button>
                    <button
                      onClick={() => handleDismiss(report._id)}
                      className="btn btn-ghost btn-sm"
                      disabled={
                        deleteCommentMutation.isPending ||
                        resolveReportMutation.isPending
                      }
                    >
                      Dismiss
                    </button>
                  </td>
                </tr>
              ))}
              {reports.length === 0 && (
                <tr>
                  <td colSpan="4" className="text-center py-4">
                    No pending reports.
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

export default ReportedComments;
