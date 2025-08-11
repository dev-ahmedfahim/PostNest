import React, { useState, useContext } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { AuthContext } from "../../context/AuthContext";
import Pagination from "../../components/Pagination";

const ManageUsers = () => {
  const { user } = useContext(AuthContext);
  const queryClient = useQueryClient();
  const token = localStorage.getItem("access-token");

  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");

  // --- Data Fetching ---
  const fetchUsers = async ({ queryKey }) => {
    const [_key, page, search] = queryKey;
    const { data } = await axios.get(
      "https://post-nest-server-side.vercel.app/users",
      {
        headers: { Authorization: `Bearer ${token}` },
        params: { page, search },
      }
    );
    return data;
  };

  const { data, isLoading, error } = useQuery({
    queryKey: ["users", currentPage, searchTerm],
    queryFn: fetchUsers,
    enabled: !!user,
  });

  const users = data?.users || [];
  const totalPages = data?.totalPages || 0;

  // --- Mutation for making a user an admin ---
  const makeAdminMutation = useMutation({
    mutationFn: (userId) => {
      return axios.patch(
        `https://post-nest-server-side.vercel.app/users/admin/${userId}`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
    },
    onSuccess: () => {
      alert("User role updated to Admin.");
      queryClient.invalidateQueries(["users"]);
    },
    onError: (error) => {
      alert(`Error: ${error.message}`);
    },
  });

  const handleMakeAdmin = (userId) => {
    makeAdminMutation.mutate(userId);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchTerm(e.target.search.value);
    setCurrentPage(1); // Reset to first page on new search
  };

  if (isLoading) return <p>Loading users...</p>;
  if (error) return <p>Error: {error.message}</p>;

  return (
    <div className="space-y-8">
      <h2 className="text-3xl font-bold">Manage Users</h2>

      {/* --- Search Bar --- */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <input
          type="text"
          name="search"
          placeholder="Search by username..."
          className="input input-bordered w-full max-w-xs"
        />
        <button type="submit" className="btn bg-orange-500 text-white">
          Search
        </button>
      </form>

      {/* --- Users Table --- */}
      <div className="bg-white p-6 rounded-xl shadow-sm">
        <div className="overflow-x-auto">
          <table className="table w-full">
            <thead className="text-gray-700">
              <tr>
                <th>#</th>
                <th>User Name</th>
                <th>User Email</th>
                <th>Subscription</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u, index) => (
                <tr key={u._id} className="hover">
                  <th>{(currentPage - 1) * 10 + index + 1}</th>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.badge === "Gold" ? "Member" : "Normal"}</td>
                  <td>
                    <button
                      onClick={() => handleMakeAdmin(u._id)}
                      disabled={u.role === "admin"}
                      className="btn btn-primary btn-sm"
                    >
                      {u.role === "admin" ? "Admin" : "Make Admin"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* --- Pagination --- */}
      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      )}
    </div>
  );
};

export default ManageUsers;
