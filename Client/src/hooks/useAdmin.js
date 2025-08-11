import { useQuery } from "@tanstack/react-query";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import axios from "axios";

const useAdmin = () => {
  const { user, loading } = useContext(AuthContext);
  const token = localStorage.getItem("access-token");

  const { data: isAdmin, isLoading: isAdminLoading } = useQuery({
    queryKey: ["isAdmin", user?.email],
    enabled: !loading && !!user?.email,
    queryFn: async () => {
      if (!token) return false;
      const res = await axios.get(
        `https://post-nest-server-side.vercel.app/users/admin/${user.email}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      return res.data.isAdmin;
    },
  });
  return [isAdmin, isAdminLoading];
};

export default useAdmin;
