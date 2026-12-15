import express from "express";
import dotenv from "dotenv";
import postsRoutes from "./routes/posts.js";
import linkedinRoutes from "./routes/linkedin.js";

dotenv.config();

const app = express();

app.use(express.json());

app.use("/auth/linkedin", linkedinRoutes);
app.use("/posts", postsRoutes);
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`OAuth server running on port ${PORT}`);
});