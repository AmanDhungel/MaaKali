"use client";
import { useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { Image as ImageIcon, Upload, X } from "react-feather";
import { formatBytes, uploadImageFile } from "@/lib/uploadImage";

/**
 * Pick or drop an image: it is compressed in the browser, uploaded through
 * our signed API (compressed again to WebP on the server) and stored in
 * Cloudinary. Removing or replacing it here clears the field; the old file
 * is deleted from Cloudinary when the record is saved.
 */
export default function ImageUploader({
  value,
  onChange,
  folder,
  error,
}: {
  value?: string;
  onChange: (url: string) => void;
  folder: "products" | "blog";
  error?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);

  const handleFile = async (file?: File | null) => {
    if (!file) return;
    setBusy(true);
    setFailure(null);
    setNote(null);
    try {
      const result = await uploadImageFile(file, folder);
      onChange(result.url);
      setNote(`Compressed ${formatBytes(result.originalBytes)} → ${formatBytes(result.bytes)}`);
    } catch (e) {
      setFailure(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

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
          handleFile(e.dataTransfer.files?.[0]);
        }}
        className={`relative flex items-center gap-4 border-2 border-dashed p-4 transition-colors ${
          dragging ? "border-forest bg-[#EEF4EF]" : error ? "border-red-400" : "border-border-light bg-white"
        }`}
      >
        <div className="w-24 h-24 shrink-0 bg-offwhite border border-border-light flex items-center justify-center overflow-hidden">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="w-full h-full object-cover" />
          ) : (
            <ImageIcon className="h-7 w-7 text-body-muted" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-ink">
            {value ? "Image uploaded" : "Drop an image here, or choose a file"}
          </p>
          <p className="text-xs text-body-muted mt-0.5">
            JPG, PNG, WebP or HEIC. Compressed automatically before upload.
          </p>
          <div className="flex flex-wrap gap-2 mt-3">
            <button
              type="button"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-2 bg-forest hover:bg-ink text-white text-xs font-bold px-3.5 py-2 transition-colors disabled:opacity-60"
            >
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
              {busy ? "Uploading…" : value ? "Replace" : "Choose image"}
            </button>
            {value && !busy && (
              <button
                type="button"
                onClick={() => {
                  onChange("");
                  setNote(null);
                }}
                className="inline-flex items-center gap-1.5 border border-border-light hover:border-red-500 hover:text-red-600 text-xs font-bold px-3 py-2 transition-colors"
              >
                <X className="h-3.5 w-3.5" /> Remove
              </button>
            )}
          </div>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/heic,image/heif"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>
      {note && <span className="text-xs text-forest">{note}</span>}
      {(failure || error) && <span className="text-xs text-red-600">{failure || error}</span>}
    </div>
  );
}
