import { getDB } from "../config/db.js";

export const createTag = async (req, res) => {
  try {
    const db = getDB();
    const tagsCollection = db.collection("tags");
    const { name } = req.body;

    const existingTag = await tagsCollection.findOne({
      name: { $regex: `^${name}$`, $options: "i" },
    });
    if (existingTag) {
      return res.status(409).send({ message: "Tag already exists." });
    }

    const result = await tagsCollection.insertOne({ name });
    res.status(201).send(result);
  } catch (error) {
    console.error("Error creating tag:", error);
    res.status(500).send({ message: "Internal Server Error" });
  }
};

// --- Controller to get all tags ---
export const getAllTags = async (req, res) => {
  try {
    const db = getDB();
    const tagsCollection = db.collection("tags");
    const tags = await tagsCollection.find({}).toArray();
    res.status(200).send(tags);
  } catch (error) {
    console.error("Error fetching tags:", error);
    res.status(500).send({ message: "Internal Server Error" });
  }
};
