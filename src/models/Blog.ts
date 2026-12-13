import mongoose from "mongoose";

const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    // Readable URL (/blog/<slug>). Set on create; older posts get one derived
    // from the title until they are next edited (see lib/content).
    slug: { type: String, index: true },
    excerpt: { type: String, required: true },
    // Sanitized HTML (see lib/sanitize).
    description: { type: String, required: true },
    author: { type: String, default: "Maa Kali Hardware" },
    tags: { type: [String], default: [] },
    image: { type: String, required: true },
    comments: [
      {
        name: { type: String, required: true },
        email: { type: String, required: true },
        comment: { type: String, required: true },
        date: { type: String, required: true },
      },
    ],
    relatedPosts: { type: [String], default: [] },
  },
  { timestamps: true }
);

const Blog = mongoose.models.Blog || mongoose.model("Blog", blogSchema);

export default Blog;
