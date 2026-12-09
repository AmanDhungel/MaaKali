import connectionDB from "@/connectDB/connectionDB";
import { requireAdmin } from "@/lib/auth";
import Product from "@/models/Product";
import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { slugForNewProduct } from "@/lib/content";

export async function GET() {
  connectionDB();
  try {
    const product = await Product.find();
    return new Response(JSON.stringify(product), { status: 200 });
  } catch {
    return new Response(JSON.stringify({ message: "Something went wrong" }), {
      status: 500,
    });
  }
}

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  await connectionDB();
  const body = await request.json();

  try {
    const product = new Product({
      id: new mongoose.Types.ObjectId().toString(),
      ...body,
      slug: await slugForNewProduct(body),
    });
    await product.save();
    // Refresh the cached product list, homepage and sitemap right away.
    revalidatePath("/", "layout");
    return new Response(JSON.stringify(product), { status: 201 });
  } catch (error) {
    console.log(error);
    return new Response(
      JSON.stringify({ message: "Something went wrong", error }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}
