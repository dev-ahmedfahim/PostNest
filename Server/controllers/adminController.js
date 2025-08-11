import { getDB } from "../config/db.js";

export const getAdminStats = async (req, res) => {
  try {
    const db = getDB();
    const usersCollection = db.collection("users");
    const postsCollection = db.collection("posts");
    const commentsCollection = db.collection("comments");

    const userCount = await usersCollection.countDocuments();
    const postCount = await postsCollection.countDocuments();
    const commentCount = await commentsCollection.countDocuments();

    const adminProfile = await usersCollection.findOne({
      email: req.decoded.email,
    });

    res.status(200).send({
      adminProfile,
      stats: {
        users: userCount,
        posts: postCount,
        comments: commentCount,
      },
    });
  } catch (error) {
    console.error("Error fetching admin stats:", error);
    res.status(500).send({ message: "Internal Server Error" });
  }
};
