"use client";
import { useState } from "react";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { Plus, X } from "react-feather";
import MultiImageUploader from "@/components/admin/MultiImageUploader";
import { Field, Section, Switch, inputClass } from "@/components/admin/ui";
import { MAX_PRODUCT_PHOTOS, PRODUCT_UNITS, type ProductInputValues } from "@/lib/validation";
import { useProducts } from "@/services/product.services";

const DEFAULT_CATEGORIES = [
  "Plumbing",
  "Electrical",
  "Painting",
  "Carpentry",
  "tiles & marbles",
  "Sanitary",
  "Tools",
  "Construction Materials",
  "False Ceiling",
  "interior Design",
];

/**
 * Product details, price, stock and website settings. Opening stock can
 * only be entered when tracking starts; after that, stock changes through
 * stock adjustments and bills so every change is recorded.
 */
export default function ProductForm({ stockAlreadyTracked = false }: { stockAlreadyTracked?: boolean }) {
  const form = useFormContext<ProductInputValues>();
  const { errors } = form.formState;
  const [featureInput, setFeatureInput] = useState("");
  const categories = useProducts({ limit: 1 }).data?.categories ?? [];

  const trackStock = useWatch({ control: form.control, name: "trackStock" }) ?? true;
  const published = useWatch({ control: form.control, name: "published" }) ?? false;
  const features = useWatch({ control: form.control, name: "features" }) ?? [];
  const description = useWatch({ control: form.control, name: "description" }) ?? "";
  const unit = useWatch({ control: form.control, name: "unit" }) || "pcs";

  const addFeature = () => {
    const f = featureInput.trim();
    if (!f) return;
    form.setValue("features", [...features, f], { shouldDirty: true });
    setFeatureInput("");
  };

  const categoryOptions = Array.from(new Set([...categories, ...DEFAULT_CATEGORIES])).sort();
  const err = (name: keyof ProductInputValues) => errors[name]?.message as string | undefined;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
      <div className="flex flex-col gap-6">
        <Section title="Product details">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Name" error={err("name")} className="sm:col-span-2">
              <input {...form.register("name")} className={inputClass(!!errors.name)} placeholder="e.g. Chocolate Enamel 1 L" />
            </Field>
            <Field label="Brand" error={err("brand")}>
              <input {...form.register("brand")} className={inputClass(!!errors.brand)} placeholder="e.g. Maha Laxmi" />
            </Field>
            <Field label="Category" error={err("category")}>
              <input list="product-categories" {...form.register("category")} className={inputClass(!!errors.category)} />
              <datalist id="product-categories">
                {categoryOptions.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </Field>
            <Field label="SKU / item code" error={err("sku")} hint="Optional, must be unique">
              <input {...form.register("sku")} className={inputClass(!!errors.sku)} />
            </Field>
            <Field label="Selling unit" error={err("unit")}>
              <select {...form.register("unit")} className={inputClass(!!errors.unit)}>
                {Array.from(new Set([...PRODUCT_UNITS, unit])).map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        </Section>

        <Section title="Price" description="Cost price is private and only used for stock value.">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Field label="Selling price (Rs.)" error={err("price")}>
              <input type="number" step="0.01" min={0} {...form.register("price")} className={inputClass(!!errors.price)} />
            </Field>
            <Field label="MRP (Rs.)" error={err("originalPrice")} hint="Optional, shown crossed out">
              <input type="number" step="0.01" min={0} {...form.register("originalPrice")} className={inputClass(!!errors.originalPrice)} />
            </Field>
            <Field label="Cost price (Rs.)" error={err("costPrice")} hint="Optional, private">
              <input type="number" step="0.01" min={0} {...form.register("costPrice")} className={inputClass(!!errors.costPrice)} />
            </Field>
          </div>
        </Section>

        <Section title="Stock">
          <div className="flex flex-col gap-5">
            <Controller
              control={form.control}
              name="trackStock"
              render={({ field }) => (
                <Switch
                  checked={!!field.value}
                  onChange={field.onChange}
                  label="Track stock for this product"
                  description="Bills reduce the count automatically and warn when stock runs low."
                />
              )}
            />
            {trackStock ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {stockAlreadyTracked ? (
                  <p className="text-sm text-body-muted sm:col-span-2">
                    To change the quantity, use <strong className="text-ink">± Stock</strong> in the inventory list, so
                    every change is recorded.
                  </p>
                ) : (
                  <Field label={`Opening stock (${unit})`} error={err("stock")}>
                    <input type="number" step="any" min={0} {...form.register("stock")} className={inputClass(!!errors.stock)} />
                  </Field>
                )}
                <Field label={`Low-stock alert at (${unit})`} error={err("lowStockAt")}>
                  <input type="number" step="any" min={0} {...form.register("lowStockAt")} className={inputClass(!!errors.lowStockAt)} />
                </Field>
              </div>
            ) : (
              <Controller
                control={form.control}
                name="inStock"
                render={({ field }) => (
                  <Switch
                    checked={!!field.value}
                    onChange={field.onChange}
                    label="Available"
                    description="Shown as in stock / out of stock on the website."
                  />
                )}
              />
            )}
          </div>
        </Section>
      </div>

      <Section
        title="Website"
        description="Stock-only items can stay hidden. Products shown on the website need a photo and a real description."
      >
        <div className="flex flex-col gap-5">
          <Controller
            control={form.control}
            name="published"
            render={({ field }) => (
              <Switch checked={!!field.value} onChange={field.onChange} label="Show on website" />
            )}
          />
          {published && (
            <>
              <div className="flex flex-col gap-1.5">
                <span className="text-[11.5px] font-bold tracking-[.06em] text-ink/70 uppercase">Photos</span>
                <Controller
                  control={form.control}
                  name="images"
                  render={({ field }) => (
                    <MultiImageUploader
                      value={field.value ?? []}
                      onChange={field.onChange}
                      max={MAX_PRODUCT_PHOTOS}
                      error={err("images")}
                    />
                  )}
                />
              </div>
              <Field
                label="Description"
                error={err("description")}
                hint={`${description.length} characters · Describe brand, size, material, uses and what it suits.`}
              >
                <textarea rows={6} {...form.register("description")} className={inputClass(!!errors.description)} />
              </Field>
              <div className="flex flex-col gap-1.5">
                <span className="text-[11.5px] font-bold tracking-[.06em] text-ink/70 uppercase">Key features</span>
                <div className="flex gap-2">
                  <input
                    value={featureInput}
                    onChange={(e) => setFeatureInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addFeature();
                      }
                    }}
                    className={`${inputClass()} flex-1`}
                    placeholder="e.g. Quick drying, 1 litre tin"
                  />
                  <button type="button" onClick={addFeature} className="bg-forest hover:bg-ink text-white px-3" aria-label="Add feature">
                    <Plus size={16} />
                  </button>
                </div>
                <ul className="flex flex-col gap-1.5 mt-1">
                  {features.map((f, i) => (
                    <li key={`${f}-${i}`} className="flex items-center justify-between gap-2 bg-offwhite border border-border-light px-3 py-1.5 text-sm">
                      {f}
                      <button
                        type="button"
                        aria-label={`Remove ${f}`}
                        onClick={() => form.setValue("features", features.filter((_, j) => j !== i), { shouldDirty: true })}
                        className="text-body-muted hover:text-red-600"
                      >
                        <X size={14} />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
              <Field label="Specifications" error={err("specifications")} hint="Name: value, separated by commas. e.g. Size: 1 litre, Finish: Glossy">
                <input {...form.register("specifications")} className={inputClass(!!errors.specifications)} />
              </Field>
              <Controller
                control={form.control}
                name="isProductNew"
                render={({ field }) => (
                  <Switch checked={!!field.value} onChange={field.onChange} label='Mark as "New"' />
                )}
              />
            </>
          )}
        </div>
      </Section>
    </div>
  );
}
