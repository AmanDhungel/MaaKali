"use client";
import { useState } from "react";
import { ShoppingCart, Check } from "react-feather";
import { useProductStore } from "@/store/product.store";
import { toast } from "react-toastify";
import Link from "next/link";
import type { PublicProduct } from "@/lib/content";
import { BUSINESS } from "@/lib/seo";

interface Props {
  /** Loaded on the server, so the first HTML response has the full content. */
  product: PublicProduct;
  related: PublicProduct[];
}

const ProductDetailClient = ({ product, related }: Props) => {
  const addToCart = useProductStore((state) => state.addToCart);
  const [quantity, setQuantity] = useState(1);
  const [activePhoto, setActivePhoto] = useState(0);
  const [activeTab, setActiveTab] = useState<"description" | "specifications">(
    "description"
  );

  return (
    <div className="bg-offwhite">
      <div className="border-b border-border-light px-[6vw] py-4">
        <nav
          aria-label="Breadcrumb"
          className="max-w-[1320px] mx-auto flex items-center gap-2 text-sm text-body-muted"
        >
          <Link href="/" className="hover:text-forest">Home</Link>
          <span>/</span>
          <Link href="/product" className="hover:text-forest">Products</Link>
          <span>/</span>
          <span className="text-forest">{product.name}</span>
        </nav>
      </div>

      <main className="max-w-[1320px] mx-auto px-[6vw] py-12 grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div>
          <div className="bg-white border border-border-light aspect-square flex items-center justify-center overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={product.images[activePhoto] ?? product.image}
              alt={
                activePhoto === 0
                  ? product.displayName
                  : `${product.displayName}, photo ${activePhoto + 1} of ${product.images.length}`
              }
              className="w-full h-full object-cover"
            />
          </div>
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3 mt-3" role="tablist" aria-label="Product photos">
              {product.images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  role="tab"
                  aria-selected={i === activePhoto}
                  aria-label={`Show photo ${i + 1}`}
                  onClick={() => setActivePhoto(i)}
                  className={`aspect-square bg-white border-2 overflow-hidden transition-colors ${
                    i === activePhoto ? "border-forest" : "border-border-light hover:border-ink/40"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" loading="lazy" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-body-muted">
              Brand: <span className="font-semibold text-ink">{product.brand}</span>
            </span>
            <span className="font-accent text-[10px] tracking-[.08em] bg-ink text-white px-2 py-1">
              {product.category}
            </span>
          </div>

          <h1 className="text-[28px] md:text-[34px] font-black tracking-[-.01em] mb-5">
            {product.displayName}
          </h1>

          <div className="mb-7">
            <div className="flex items-center gap-3">
              <span className="text-3xl font-black text-ink">
                Rs. {Number(product.price).toLocaleString()}
              </span>
              {product.originalPrice && (
                <span className="text-lg text-body-muted line-through">
                  Rs. {Number(product.originalPrice).toLocaleString()}
                </span>
              )}
            </div>
            <p className="text-sm text-body-muted mt-1">Inclusive of all taxes</p>
          </div>

          {product.featureList.length > 0 && (
            <div className="mb-7">
              <h2 className="text-base font-extrabold mb-3">Key Features</h2>
              <ul className="space-y-2">
                {product.featureList.map((feature, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-forest mt-1 shrink-0" />
                    <span className="text-body-muted text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mb-7">
            <h2 className="text-base font-extrabold mb-2.5">Quantity</h2>
            <div className="flex items-center border border-border-light w-32">
              <button
                aria-label="Decrease quantity"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="px-3 py-2 text-ink hover:bg-offwhite"
              >
                -
              </button>
              <span className="flex-1 text-center">{quantity}</span>
              <button
                aria-label="Increase quantity"
                onClick={() => setQuantity(quantity + 1)}
                className="px-3 py-2 text-ink hover:bg-offwhite"
              >
                +
              </button>
            </div>
          </div>

          <button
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
            className="w-full sm:w-auto bg-forest hover:bg-mint hover:text-ink text-white py-4 px-8 font-extrabold flex items-center justify-center gap-2.5 transition-colors mb-6"
          >
            <ShoppingCart className="h-5 w-5" />
            Add to Cart
          </button>

          <div
            className={`text-sm font-semibold ${
              product.inStock === "true" ? "text-forest" : "text-red-500"
            }`}
          >
            {product.inStock === "true" ? "In Stock" : "Out of Stock"}
          </div>
        </div>
      </main>

      <div className="max-w-[1320px] mx-auto px-[6vw] pb-16">
        <div className="border-b border-border-light flex gap-8">
          <button
            onClick={() => setActiveTab("description")}
            className={`py-4 border-b-2 font-bold text-sm ${
              activeTab === "description" ? "border-forest text-forest" : "border-transparent text-body-muted"
            }`}
          >
            Description
          </button>
          {product.specList.length > 0 && (
            <button
              onClick={() => setActiveTab("specifications")}
              className={`py-4 border-b-2 font-bold text-sm ${
                activeTab === "specifications" ? "border-forest text-forest" : "border-transparent text-body-muted"
              }`}
            >
              Specifications
            </button>
          )}
        </div>

        <div className="py-8">
          {activeTab === "description" && (
            <p className="text-body-muted leading-relaxed whitespace-pre-line max-w-[760px]">
              {product.description ||
                `Call ${BUSINESS.telephoneDisplay} for details about ${product.displayName}.`}
            </p>
          )}
          {activeTab === "specifications" && product.specList.length > 0 && (
            <table className="min-w-full divide-y divide-border-light">
              <tbody className="divide-y divide-border-light">
                {product.specList.map((spec, index) => (
                  <tr key={index}>
                    <td className="py-3 pr-6 text-sm font-bold text-ink w-1/3">{spec.name}</td>
                    <td className="py-3 text-sm text-body-muted">{spec.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="max-w-[1320px] mx-auto px-[6vw] pb-20">
          <h2 className="text-2xl font-black mb-7">Related Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((item) => (
              <Link
                key={item._id}
                href={`/product/${item.slug}`}
                className="bg-white border border-border-light hover:-translate-y-1 transition-transform"
              >
                <div className="aspect-square bg-[#EEF4EF] flex items-center justify-center overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.displayName}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-sm mb-2 line-clamp-2">{item.name}</h3>
                  <div className="text-base font-black">Rs. {Number(item.price).toLocaleString()}</div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetailClient;
