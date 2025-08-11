import { getDB } from "../config/db.js";
import { ObjectId } from "mongodb";

// --- Controller to get all users (with search and pagination) ---
export const getAllUsers = async (req, res) => {
  try {
    const db = getDB();
    const usersCollection = db.collection("users");

    const { search, page = 1 } = req.query;
    const limit = 10; // 10 users per page
    const skip = (parseInt(page) - 1) * limit;

    const query = {};
    if (search) {
      query.name = { $regex: search, $options: "i" };
    }

    const users = await usersCollection
      .find(query)
      .skip(skip)
      .limit(limit)
      .toArray();
    const totalUsers = await usersCollection.countDocuments(query);

    res.status(200).send({
      users,
      totalPages: Math.ceil(totalUsers / limit),
    });
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).send({ message: "Internal Server Error" });
  }
};

// --- Controller to create a new user ---
export const createUser = async (req, res) => {
  try {
    const db = getDB();
    const usersCollection = db.collection("users");
    const user = req.body;

    const existingUser = await usersCollection.findOne({ email: user.email });
    if (existingUser) {
      return res.status(200).send({ message: "User already exists." });
    }

    const newUser = {
      ...user,
      role: "user",
      badge: "Bronze",
      createdAt: new Date(),
    };

    const result = await usersCollection.insertOne(newUser);
    res.status(201).send(result);
  } catch (error) {
    console.error("Error creating user:", error);
    res.status(500).send({ message: "Internal Server Error" });
  }
};

// --- Controller to get the logged-in user's profile ---
export const getUserProfile = async (req, res) => {
  try {
    const db = getDB();
    const userEmail = req.decoded.email;

    const usersCollection = db.collection("users");
    const postsCollection = db.collection("posts");
    const commentsCollection = db.collection("comments");

    const userProfile = await usersCollection.findOne({ email: userEmail });
    if (!userProfile) {
      return res.status(404).send({ message: "User not found." });
    }

    const recentPosts = await postsCollection
      .find({ authorEmail: userEmail })
      .sort({ createdAt: -1 })
      .limit(3)
      .toArray();
    recentPosts.forEach((post) => {
      post.voteDifference = (post.upVote || 0) - (post.downVote || 0);
    });

    const postCount = await postsCollection.countDocuments({
      authorEmail: userEmail,
    });
    const commentsCount = await commentsCollection.countDocuments({
      commenterEmail: userEmail,
    });

    const votesAggregation = await postsCollection
      .aggregate([
        { $match: { authorEmail: userEmail } },
        { $group: { _id: null, totalUpVotes: { $sum: "$upVote" } } },
      ])
      .toArray();
    const totalVotesReceived =
      votesAggregation.length > 0 ? votesAggregation[0].totalUpVotes : 0;

    const profileData = {
      ...userProfile,
      postCount,
      commentsCount,
      totalVotesReceived,
      recentPosts,
    };

    res.status(200).send(profileData);
  } catch (error) {
    console.error("Error fetching user profile:", error);
    res.status(500).send({ message: "Internal Server Error" });
  }
};

// --- Controller to check if a user is an admin ---
export const checkAdmin = async (req, res) => {
  try {
    const db = getDB();
    const usersCollection = db.collection("users");
    const email = req.params.email;

    if (req.decoded.email !== email) {
      return res.status(403).send({ message: "Forbidden access" });
    }

    const user = await usersCollection.findOne({ email: email });
    const isAdmin = user?.role === "admin";
    res.status(200).send({ isAdmin });
  } catch (error) {
    console.error("Error checking admin status:", error);
    res.status(500).send({ message: "Internal Server Error" });
  }
};

// --- Controller to make a user an admin ---
export const makeAdmin = async (req, res) => {
  try {
    const db = getDB();
    const usersCollection = db.collection("users");
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid User ID format." });
    }

    const filter = { _id: new ObjectId(id) };
    const updateDoc = {
      $set: {
        role: "admin",
      },
    };

    const result = await usersCollection.updateOne(filter, updateDoc);
    res.status(200).send(result);
  } catch (error) {
    console.error("Error making admin:", error);
    res.status(500).send({ message: "Internal Server Error" });
  }
};
export const updateUserProfile = async (req, res) => {
  try {
    const db = getDB();
    const usersCollection = db.collection("users");
    const userEmail = req.decoded.email;
    const updatedData = req.body; // e.g., { aboutMe: "New text" }

    const filter = { email: userEmail };
    const updateDoc = {
      $set: updatedData,
    };

    const result = await usersCollection.updateOne(filter, updateDoc);
    res.status(200).send(result);
  } catch (error) {
    console.error("Error updating user profile:", error);
    res.status(500).send({ message: "Internal Server Error" });
  }
};
