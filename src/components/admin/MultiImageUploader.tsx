"use client";
import { useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { Plus, Star, X } from "react-feather";
import { formatBytes, uploadImageFile } from "@/lib/uploadImage";

/**
 * Up to `max` photos for a product. The first photo is the main one (used
 * in lists, search results and shares). Each file is compressed in the
 * browser and again on the server before it is stored in Cloudinary.
 * Removed photos are deleted from Cloudinary when the product is saved.
 */
export default function MultiImageUploader({
  value,
  onChange,
  max = 3,
  error,
}: {
  value: string[];
  onChange: (urls: string[]) => void;
  max?: number;
  error?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const free = max - value.length;

  const handleFiles = async (files: FileList | File[] | null) => {
    const list = Array.from(files ?? []).filter((f) => f.type.startsWith("image/") || /\.(heic|heif)$/i.test(f.name));
    if (!list.length) return;
    const take = list.slice(0, Math.max(0, free));
    setFailure(list.length > take.length ? `Only ${max} photos per product: ${list.length - take.length} not added.` : null);
    setNote(null);
    if (!take.length) return;

    setUploading(take.length);
    let urls = [...value];
    let before = 0;
    let after = 0;
    for (const file of take) {
      try {
        const result = await uploadImageFile(file, "products");
        urls = [...urls, result.url];
        before += result.originalBytes;
        after += result.bytes;
        onChange(urls);
      } catch (e) {
        setFailure(e instanceof Error ? e.message : "Upload failed.");
      } finally {
        setUploading((n) => n - 1);
      }
    }
    if (after) setNote(`Compressed ${formatBytes(before)} → ${formatBytes(after)}`);
    if (inputRef.current) inputRef.current.value = "";
  };

  const makeMain = (index: number) => onChange([value[index], ...value.filter((_, i) => i !== index)]);
  const remove = (index: number) => onChange(value.filter((_, i) => i !== index));

  return (
    <div className="flex flex-col gap-2">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`grid grid-cols-3 gap-3 p-3 border-2 border-dashed transition-colors ${
          dragging ? "border-forest bg-[#EEF4EF]" : error ? "border-red-400" : "border-border-light bg-white"
        }`}
      >
        {value.map((url, i) => (
          <div key={url} className="relative aspect-square bg-offwhite border border-border-light overflow-hidden group">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
            {i === 0 ? (
              <span className="absolute top-1.5 left-1.5 bg-forest text-white text-[10.5px] font-bold px-1.5 py-0.5">Main</span>
            ) : (
              <button
                type="button"
                onClick={() => makeMain(i)}
                className="absolute top-1.5 left-1.5 inline-flex items-center gap-1 bg-white/95 text-ink text-[10.5px] font-bold px-1.5 py-0.5 hover:bg-forest hover:text-white"
              >
                <Star className="h-3 w-3" /> Make main
              </button>
            )}
            <button
              type="button"
              aria-label={`Remove photo ${i + 1}`}
              onClick={() => remove(i)}
              className="absolute top-1.5 right-1.5 w-6 h-6 flex items-center justify-center bg-ink/80 text-white hover:bg-red-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}

        {Array.from({ length: Math.min(uploading, free) }).map((_, i) => (
          <div key={`up-${i}`} className="aspect-square bg-offwhite border border-border-light flex items-center justify-center">
            <Loader2 className="h-5 w-5 animate-spin text-forest" />
          </div>
        ))}

        {value.length + uploading < max && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="aspect-square border border-dashed border-border-light hover:border-forest hover:bg-[#EEF4EF] flex flex-col items-center justify-center gap-1 text-body-muted hover:text-forest transition-colors"
          >
            <Plus className="h-5 w-5" />
            <span className="text-xs font-bold">Add photo</span>
            <span className="text-[10.5px]">{max - value.length - uploading} left</span>
          </button>
        )}
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/heic,image/heif"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>
      <span className="text-xs text-body-muted">
        Up to {max} photos. Drop several at once. The first photo is the main one; use “Make main” to change it.
      </span>
      {note && <span className="text-xs text-forest">{note}</span>}
      {(failure || error) && <span className="text-xs text-red-600">{failure || error}</span>}
    </div>
  );
}
