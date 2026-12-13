import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { MongoClient } from 'mongodb';


dotenv.config();


// connect to database
const client = new MongoClient(process.env.MONGODB_URI);

export async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("You successfully connected to MongoDB!");
    return client;
  } catch (err) {
    console.dir(err);
  }
}

// Call this only when your application terminates
export async function disconnectFromMongoDB() {
  await client.close();
}

const connectedClient = await connectToMongoDB();

const db = connectedClient.db("secure-file-vault");

const usersCollection = db.collection("users");

const app = express();
const PORT = process.env.PORT || 8000;

app.use(express.json());
app.use(cors());

app.get("/", (req, res) => {
  res.send("Secure File System!");
})


app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
})