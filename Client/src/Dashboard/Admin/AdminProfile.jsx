import React, { useContext } from "react";
import { useForm } from "react-hook-form";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { AuthContext } from "../../context/AuthContext";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";

const AdminProfile = () => {
  const { user } = useContext(AuthContext);
  const queryClient = useQueryClient();
  const token = localStorage.getItem("access-token");
  const { register, handleSubmit, reset } = useForm();

  const { data: adminData, isLoading } = useQuery({
    queryKey: ["adminStats", user?.email],
    queryFn: async () => {
      const { data } = await axios.get("https://post-nest-server-side.vercel.app/admin/stats", {
        headers: { Authorization: `Bearer ${token}` },
      });
      return data;
    },
    enabled: !!user,
  });

  const addTagMutation = useMutation({
    mutationFn: (newTag) =>
      axios.post("https://post-nest-server-side.vercel.app/tags", newTag, {
        headers: { Authorization: `Bearer ${token}` },
      }),
    onSuccess: () => {
      alert("Tag added successfully!");
      queryClient.invalidateQueries({ queryKey: ["tags"] });
      reset();
    },
    onError: (error) =>
      alert(`Error: ${error.response?.data?.message || error.message}`),
  });

  const onAddTagSubmit = ({ tagName }) => {
    addTagMutation.mutate({ name: tagName });
  };

  if (isLoading) return <p>Loading admin profile...</p>;

  const chartData = [
    { name: "Users", value: adminData?.stats?.users || 0 },
    { name: "Posts", value: adminData?.stats?.posts || 0 },
    { name: "Comments", value: adminData?.stats?.comments || 0 },
  ];
  const COLORS = ["#0088FE", "#00C49F", "#FFBB28"];

  return (
    <div className="space-y-8">
      <h2 className="text-3xl font-bold">
        Welcome, {adminData?.adminProfile?.name}
      </h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Site Statistics & Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h3 className="text-xl font-bold mb-4">Site Statistics</h3>
          <div style={{ width: "100%", height: 300 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  fill="#8884d8"
                  label
                >
                  {chartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Add New Tag */}
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h3 className="text-xl font-bold mb-4">Add a New Tag</h3>
          <form onSubmit={handleSubmit(onAddTagSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700">
                Tag Name *
              </label>
              <input
                type="text"
                {...register("tagName", { required: true })}
                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-orange-500 focus:border-orange-500"
                placeholder="e.g., Artificial Intelligence"
              />
            </div>
            <button
              type="submit"
              disabled={addTagMutation.isPending}
              className="btn bg-orange-500 text-white w-full"
            >
              {addTagMutation.isPending ? "Adding..." : "Add Tag"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminProfile;
