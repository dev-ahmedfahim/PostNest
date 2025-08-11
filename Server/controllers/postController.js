import { getDB } from "../config/db.js";
import { ObjectId } from "mongodb"; 

// --- Controller to get a single post by its ID ---
export const getPostById = async (req, res) => {
  try {
    const db = getDB();
    const postsCollection = db.collection("posts");
    const id = req.params.id; 

    // 2. Validate the ID format before querying
    if (!ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid post ID format." });
    }

    // 3. Find the post by its _id
    const post = await postsCollection.findOne({ _id: new ObjectId(id) });

    if (!post) {
      return res.status(404).send({ message: "Post not found." });
    }

    res.status(200).send(post);
  } catch (error) {
    console.error("Error fetching single post:", error);
    res.status(500).send({ message: "Internal Server Error" });
  }
};

export const getMyPosts = async (req, res) => {
  try {
    const db = getDB();
    const postsCollection = db.collection("posts");
    const userEmail = req.decoded.email;

    const myPosts = await postsCollection
      .find({ authorEmail: userEmail })
      .sort({ createdAt: -1 })
      .toArray();

    // Calculate vote difference for each post
    myPosts.forEach((post) => {
      post.voteDifference = (post.upVote || 0) - (post.downVote || 0);
    });

    res.status(200).send(myPosts);
  } catch (error) {
    console.error("Error fetching user's posts:", error);
    res.status(500).send({ message: "Internal Server Error" });
  }
};

// --- Controller to delete a post ---
export const deletePost = async (req, res) => {
  try {
    const db = getDB();
    const postsCollection = db.collection("posts");
    const { id } = req.params;
    const userEmail = req.decoded.email;

    // Security Check: Find the post first to ensure the user owns it
    const post = await postsCollection.findOne({ _id: new ObjectId(id) });
    if (!post) {
      return res.status(404).send({ message: "Post not found." });
    }

    if (post.authorEmail !== userEmail) {
      return res
        .status(403)
        .send({ message: "Forbidden: You can only delete your own posts." });
    }

    // If checks pass, delete the post
    const result = await postsCollection.deleteOne({ _id: new ObjectId(id) });
    res.status(200).send(result);
  } catch (error) {
    console.error("Error deleting post:", error);
    res.status(500).send({ message: "Internal Server Error" });
  }
};

// --- Controller to get all posts ---
export const getAllPosts = async (req, res) => {
  try {
    const db = getDB();
    const postsCollection = db.collection("posts");

    const { tag, sort, page = 1 } = req.query;
    const limit = 5;
    const skip = (parseInt(page) - 1) * limit;

    let aggregationPipeline = [];

    // --- Match Stage for Filtering by Tag and Visibility ---
    const matchStage = { $match: { visibility: "public" } };
    if (tag) {
      matchStage.$match.tags = { $regex: new RegExp(`^${tag}$`, "i") };
      // Save the search term
      const searchesCollection = db.collection("searches");
      searchesCollection.insertOne({ term: tag, createdAt: new Date() });
    }
    aggregationPipeline.push(matchStage);

    // --- Lookup Stage to get comments ---
    aggregationPipeline.push({
      $lookup: {
        from: "comments",
        localField: "_id",
        foreignField: "postId",
        as: "commentsData",
      },
    });

    // --- Add Fields Stage to calculate counts ---
    aggregationPipeline.push({
      $addFields: {
        commentsCount: { $size: "$commentsData" },
        voteDifference: { $subtract: ["$upVote", "$downVote"] },
      },
    });

    // --- Sort Stage ---
    if (sort === "popular") {
      aggregationPipeline.push({ $sort: { voteDifference: -1 } });
    } else {
      aggregationPipeline.push({ $sort: { createdAt: -1 } });
    }

    // --- Pagination Stages ---
    aggregationPipeline.push({ $skip: skip });
    aggregationPipeline.push({ $limit: limit });

    // --- Execute the pipeline ---
    const posts = await postsCollection
      .aggregate(aggregationPipeline)
      .toArray();

    // --- Get total count for pagination ---
    const totalPosts = await postsCollection.countDocuments(matchStage.$match);

    res.status(200).send({ posts, totalPages: Math.ceil(totalPosts / limit) });
  } catch (error) {
    console.error("Error fetching posts:", error);
    res.status(500).send({ message: "Internal Server Error" });
  }
};

// --- Controller to create a new post (a protected action) ---
export const createPost = async (req, res) => {
  try {
    const db = getDB();
    const postsCollection = db.collection("posts");
    const postData = req.body;
    const authorEmail = req.decoded.email;
    const usersCollection = db.collection("users");
    const author = await usersCollection.findOne({ email: authorEmail });

    if (!author) {
      return res.status(404).send({ message: "Author not found." });
    }

    const newPost = {
      authorName: author.name,
      authorImage: author.photoURL,
      authorEmail: author.email,
      postTitle: postData.postTitle,
      postDescription: postData.postDescription,
      tags: postData.tags,
      upVote: 0,
      downVote: 0,
      upVotedBy: [],
      downVotedBy: [],
      visibility: "public",
      createdAt: new Date(),
    };

    const result = await postsCollection.insertOne(newPost);
    res.status(201).send(result);
  } catch (error) {
    console.error("Error creating post:", error);
    res.status(500).send({ message: "Internal Server Error" });
  }
};

export const handleVote = async (req, res) => {
  try {
    const db = getDB();
    const postsCollection = db.collection("posts");
    const { id } = req.params;
    const { voteType } = req.body;
    const userEmail = req.decoded.email;

    const post = await postsCollection.findOne({ _id: new ObjectId(id) });
    if (!post) {
      return res.status(404).send({ message: "Post not found." });
    }

    const hasUpvoted = (post.upVotedBy || []).includes(userEmail);
    const hasDownvoted = (post.downVotedBy || []).includes(userEmail);
    let updateQuery = {};

    if (voteType === "upvote") {
      if (hasUpvoted) {
        // User is un-doing their upvote
        updateQuery = { $inc: { upVote: -1 }, $pull: { upVotedBy: userEmail } };
      } else {
        // User is casting a new upvote
        updateQuery = {
          $inc: { upVote: 1 },
          $addToSet: { upVotedBy: userEmail },
        };
        if (hasDownvoted) {
          // If they had previously downvoted, remove that
          updateQuery.$inc.downVote = -1;
          updateQuery.$pull = { downVotedBy: userEmail };
        }
      }
    } else if (voteType === "downvote") {
      if (hasDownvoted) {
        // User is un-doing their downvote
        updateQuery = {
          $inc: { downVote: -1 },
          $pull: { downVotedBy: userEmail },
        };
      } else {
        // User is casting a new downvote
        updateQuery = {
          $inc: { downVote: 1 },
          $addToSet: { downVotedBy: userEmail },
        };
        if (hasUpvoted) {
          // If they had previously upvoted, remove that
          updateQuery.$inc.upVote = -1;
          updateQuery.$pull = { upVotedBy: userEmail };
        }
      }
    }

    const result = await postsCollection.updateOne(
      { _id: new ObjectId(id) },
      updateQuery
    );
    res.status(200).send(result);
  } catch (error) {
    console.error("Error handling vote:", error);
    res.status(500).send({ message: "Internal Server Error" });
  }
};

export const updatePostVisibility = async (req, res) => {
  try {
    const db = getDB();
    const postsCollection = db.collection("posts");
    const { id } = req.params;
    const { visibility } = req.body;
    const userEmail = req.decoded.email;

    // Security Check: Ensure the user owns the post
    const post = await postsCollection.findOne({ _id: new ObjectId(id) });
    if (post.authorEmail !== userEmail) {
      return res
        .status(403)
        .send({
          message:
            "Forbidden: You can only change the visibility of your own posts.",
        });
    }

    const result = await postsCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { visibility: visibility } }
    );
    res.status(200).send(result);
  } catch (error) {
    console.error("Error updating visibility:", error);
    res.status(500).send({ message: "Internal Server Error" });
  }
};