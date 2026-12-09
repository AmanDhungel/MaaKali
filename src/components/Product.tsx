"use client";
import { useEffect, useMemo, useState } from "react";
import { ShoppingCart } from "react-feather";
import { useProductStore } from "@/store/product.store";
import { toast } from "react-toastify";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import Eyebrow from "@/components/Eyebrow";
import type { PublicProduct } from "@/lib/content";

const ProductCard = ({ product, index = 0 }: { product: PublicProduct; index?: number }) => {
  const addToCart = useProductStore((state) => state.addToCart);
  const href = `/product/${product.slug}`;

  return (
    <Reveal
      index={index % 8}
      className="group bg-white border border-border-light flex flex-col transition-all hover:-translate-y-1 hover:shadow-[0_20px_40px_rgba(10,20,29,.12)]"
    >
      <Link href={href} className="relative block aspect-square bg-[#EEF4EF] overflow-hidden">
        <img
          src={product.image}
          alt={product.displayName}
          loading="lazy"
          className="w-full h-full object-cover"
        />
        <span className="absolute top-2.5 left-2.5 bg-ink text-white font-accent text-[9.5px] tracking-[.08em] px-2 py-1">
          {product.category}
        </span>
        {product.isProductNew?.toLowerCase() === "true" && (
          <div className="absolute top-2.5 right-2.5 bg-forest text-white text-xs font-bold px-2 py-1">
            NEW
          </div>
        )}
      </Link>

      <div className="p-[18px] flex flex-col gap-2 flex-1">
        <span className="text-[11px] text-body-muted uppercase">{product.brand}</span>

        <Link href={href}>
          <h3 className="text-[15.5px] font-bold leading-snug line-clamp-2 hover:text-forest transition-colors">
            {product.name}
          </h3>
        </Link>

        <div className="mt-auto flex items-center justify-between pt-2.5">
          <div>
            <span className="font-black text-[16px] text-ink">
              Rs. {Number(product.price).toLocaleString()}
            </span>
            {product.originalPrice && (
              <span className="text-xs text-body-muted line-through ml-2">
                Rs. {Number(product.originalPrice).toLocaleString()}
              </span>
            )}
          </div>
          <button
            aria-label={`Add ${product.name} to cart`}
            className="w-[34px] h-[34px] bg-forest hover:bg-mint hover:text-ink text-white flex items-center justify-center font-extrabold transition-colors"
            onClick={() => {
              addToCart(product);
              toast.success("Product added to cart!", {
                position: "bottom-center",
                autoClose: 1000,
                pauseOnHover: false,
                draggable: false,
                theme: "dark",
              });
            }}
          >
            <ShoppingCart className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-1 pt-2.5 border-t border-border-light">
          <span
            className={`text-xs font-semibold ${
              product.inStock === "true" ? "text-forest" : "text-red-500"
            }`}
          >
            {product.inStock === "true" ? "In Stock" : "Out of Stock"}
          </span>
        </div>
      </div>
    </Reveal>
  );
};

interface ProductShowcaseProps {
  /** Rendered on the server, so every product link is in the page HTML. */
  products: PublicProduct[];
  heading?: string;
}

const ProductShowcase = ({
  products,
  heading = "Featured products from Maa Kali Hardware",
}: ProductShowcaseProps) => {
  const [activeCat, setActiveCat] = useState("All");

  // Lets service pages deep-link into a pre-filtered category, e.g. /product?category=Plumbing
  useEffect(() => {
    const category = new URLSearchParams(window.location.search).get("category");
    if (category) setActiveCat(category);
  }, []);

  const cats = useMemo(
    () => ["All", ...Array.from(new Set(products.map((p) => p.category))).sort()],
    [products]
  );

  const filtered = useMemo(
    () => (activeCat === "All" ? products : products.filter((p) => p.category === activeCat)),
    [products, activeCat]
  );

  return (
    <section className="bg-offwhite px-[6vw] py-[100px]" id="products">
      <div className="max-w-[1320px] mx-auto">
        <Reveal className="mb-10">
          <Eyebrow index="02" label="SHOP BY CATEGORY" />
          <h2 className="font-black tracking-[-.02em] leading-[1.02] max-w-[680px] text-[clamp(28px,3.6vw,44px)]">
            {heading}
          </h2>
        </Reveal>

        <div className="flex gap-2.5 flex-wrap mb-9 border-b border-border-light pb-7">
          {cats.map((c) => (
            <button
              key={c}
              onClick={() => setActiveCat(c)}
              className={`px-5 py-[11px] text-sm font-semibold transition-colors ${
                c === activeCat
                  ? "bg-ink text-white border border-ink"
                  : "bg-white text-ink border border-border-light hover:border-forest"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-[22px]">
          {filtered.length > 0 ? (
            filtered.map((product, i) => (
              <ProductCard key={product._id} product={product} index={i} />
            ))
          ) : (
            <p className="text-body-muted">No products available</p>
          )}
        </div>

        <p className="mt-10 text-body-muted text-[15px]">
          This is a selection of what we sell. Our Bhaktapur store carries 12,000+ items, so if
          you don&apos;t see what you need,{" "}
          <Link href="/contact" className="text-forest font-semibold underline underline-offset-2">
            call or message us
          </Link>{" "}
          to check stock.
        </p>
      </div>
    </section>
  );
};

export default ProductShowcase;
