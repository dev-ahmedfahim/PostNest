import { getDB } from "../config/db.js";
import { ObjectId } from "mongodb";

export const createReport = async (req, res) => {
  try {
    const db = getDB();
    const { commentId, feedback } = req.body;
    const reportedByEmail = req.decoded.email;

    // Fetch original comment to store its details
    const commentsCollection = db.collection("comments");
    const comment = await commentsCollection.findOne({
      _id: new ObjectId(commentId),
    });
    if (!comment) {
      return res.status(404).send({ message: "Comment not found." });
    }

    const newReport = {
      commentId: new ObjectId(commentId),
      commentText: comment.commentText,
      commenterEmail: comment.commenterEmail,
      feedback,
      reportedByEmail,
      status: "pending",
      createdAt: new Date(),
    };

    const reportsCollection = db.collection("reports");
    const result = await reportsCollection.insertOne(newReport);
    res.status(201).send(result);
  } catch (error) {
    console.error("Error creating report:", error);
    res.status(500).send({ message: "Internal Server Error" });
  }
};

export const getAllReports = async (req, res) => {
  try {
    const db = getDB();
    const reportsCollection = db.collection("reports");
    const reports = await reportsCollection
      .find({ status: "pending" })
      .sort({ createdAt: -1 })
      .toArray();
    res.status(200).send(reports);
  } catch (error) {
    console.error("Error fetching reports:", error);
    res.status(500).send({ message: "Internal Server Error" });
  }
};

export const resolveReport = async (req, res) => {
  try {
    const db = getDB();
    const reportsCollection = db.collection("reports");
    const { id } = req.params;
    const result = await reportsCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { status: "resolved" } }
    );
    res.status(200).send(result);
  } catch (error) {
    console.error("Error resolving report:", error);
    res.status(500).send({ message: "Internal Server Error" });
  }
};
