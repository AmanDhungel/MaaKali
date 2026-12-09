import connectionDB from "@/connectDB/connectionDB";
import { requireAdmin } from "@/lib/auth";
import Product from "@/models/Product";
import { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { currentProductSlug } from "@/lib/content";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ product: string }> }
) {
  const { product } = await params;
  try {
    await connectionDB();
    const productData = await Product.findById(product);
    if (!productData) {
      return new Response(JSON.stringify({ message: "Product not found" }), {
        status: 404,
      });
    }
    return new Response(JSON.stringify(productData), { status: 200 });
  } catch (error) {
    return new Response(
      JSON.stringify({ message: "Something went wrong", error }),
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ product: string }> }
) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { product } = await params;
  try {
    await connectionDB();
    const deletedProduct = await Product.findByIdAndDelete(product);
    if (!deletedProduct) {
      return new Response(JSON.stringify({ message: "Product not found" }), {
        status: 404,
      });
    }
    revalidatePath("/", "layout");
    return new Response(JSON.stringify(deletedProduct), { status: 200 });
  } catch (error) {
    console.error("Error deleting product:", error);
    return new Response(
      JSON.stringify({ message: "Something went wrong", error }),
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ product: string }> }
) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { product } = await params;
  const body = await request.json();
  const {
    image,
    name,
    category,
    brand,
    price,
    originalPrice,
    rating,
    inStock,
    isProductNew,
    features,
    description,
    specifications,
    relatedProducts,
  } = body;
  try {
    await connectionDB();
    // Freeze the product's current URL before a rename can change it.
    const existing = await Product.findById(product).select("slug").lean<{ slug?: string }>();
    const slug = existing?.slug || (await currentProductSlug(product)) || undefined;
    const updatedProduct = await Product.findByIdAndUpdate(
      product,
      {
        slug,
        image,
        name,
        category,
        brand,
        price,
        originalPrice,
        rating,
        inStock,
        isProductNew,
        features,
        description,
        specifications,
        relatedProducts,
      },
      { new: true }
    );
    if (!updatedProduct) {
      return new Response(JSON.stringify({ message: "Product not found" }), {
        status: 404,
      });
    }
    revalidatePath("/", "layout");
    return new Response(JSON.stringify(updatedProduct), { status: 200 });
  } catch (error) {
    return new Response(
      JSON.stringify({ message: "Something went wrong", error }),
      { status: 500 }
    );
  }
}
