"use client";
import { useEffect, useMemo, useState } from "react";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { toast } from "react-toastify";
import FroalaEditorComponent from "react-froala-wysiwyg";
import "froala-editor/css/froala_style.min.css";
import "froala-editor/css/froala_editor.pkgd.min.css";
import { Plus, X } from "react-feather";
import { Loader2 } from "lucide-react";
import type { BlogPostFormProps } from "@/types/blog.types";
import ImageUploader from "@/components/admin/ImageUploader";
import { Field, inputClass } from "@/components/admin/ui";
import { uploadImageFile } from "@/lib/uploadImage";

type FroalaEditor = {
  image: { insert: (url: string, sanitize: boolean, data: null, existing: unknown) => void; get: () => unknown };
};

const BlogForm = () => {
  const form = useFormContext<BlogPostFormProps>();
  const { errors } = form.formState;
  const [tagInput, setTagInput] = useState("");
  const [editorReady, setEditorReady] = useState(false);
  const tags = useWatch({ control: form.control, name: "tags" }) ?? [];
  const excerpt = useWatch({ control: form.control, name: "excerpt" }) ?? "";

  // Froala's plugins touch `window`, so load them in the browser only.
  useEffect(() => {
    let alive = true;
    import("froala-editor/js/plugins.pkgd.min.js").then(() => alive && setEditorReady(true));
    return () => {
      alive = false;
    };
  }, []);

  const editorConfig = useMemo(
    () => ({
      placeholderText: "Write the article. Use Heading 2 for each section.",
      heightMin: 360,
      charCounterCount: true,
      // Pasted text keeps its structure but not colours/fonts from other sites.
      pasteDeniedAttrs: ["style", "class", "id"],
      htmlRemoveTags: ["script", "style", "iframe", "object", "embed"],
      paragraphFormat: { N: "Normal", H2: "Heading 2", H3: "Heading 3" },
      toolbarButtons: [
        ["paragraphFormat", "bold", "italic", "underline"],
        ["formatOL", "formatUL", "quote", "insertHR"],
        ["insertLink", "insertImage", "insertTable"],
        ["undo", "redo", "clearFormatting"],
      ],
      imageInsertButtons: ["imageBack", "|", "imageUpload"],
      imageAllowedTypes: ["jpeg", "jpg", "png", "webp", "gif"],
      imageDefaultWidth: 0,
      videoUpload: false,
      fileUpload: false,
      events: {
        // Compress and upload inline images through our own signed API
        // instead of Froala's default upload endpoint.
        "image.beforeUpload": function (this: FroalaEditor, files: FileList) {
          const editor = this;
          const file = files?.[0];
          if (file) {
            uploadImageFile(file, "blog")
              .then((r) => editor.image.insert(r.url, false, null, editor.image.get()))
              .catch((e) => toast.error(e instanceof Error ? e.message : "Image upload failed"));
          }
          return false;
        },
      },
    }),
    []
  );

  const addTag = () => {
    const tag = tagInput.trim();
    if (!tag) return;
    if (!tags.some((t) => t.toLowerCase() === tag.toLowerCase())) {
      form.setValue("tags", [...tags, tag], { shouldDirty: true, shouldValidate: true });
    }
    setTagInput("");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-8">
      <div className="flex flex-col gap-6 min-w-0">
        <Field label="Title" error={errors.title?.message}>
          <input type="text" {...form.register("title")} className={inputClass(!!errors.title)} />
        </Field>

        <Field
          label="Summary"
          error={errors.excerpt?.message}
          hint={`${excerpt.length}/400 · Shown under the title and in Google results (keep to ~155).`}
        >
          <textarea rows={3} {...form.register("excerpt")} className={inputClass(!!errors.excerpt)} />
        </Field>

        <div className="flex flex-col gap-1.5">
          <span className="text-[11.5px] font-bold tracking-[.06em] text-ink/70 uppercase">Content</span>
          <div className="border border-border-light bg-white [&_.fr-box.fr-basic_.fr-element]:min-h-[360px]">
            {editorReady ? (
              <Controller
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FroalaEditorComponent
                    tag="textarea"
                    config={editorConfig}
                    model={field.value ?? ""}
                    onModelChange={(html: string) => field.onChange(html)}
                  />
                )}
              />
            ) : (
              <div className="flex items-center justify-center h-[360px] text-body-muted">
                <Loader2 className="h-5 w-5 animate-spin" />
              </div>
            )}
          </div>
          {errors.description && <span className="text-red-600 text-xs">{errors.description.message}</span>}
        </div>
      </div>

      <aside className="flex flex-col gap-6">
        <div className="flex flex-col gap-1.5">
          <span className="text-[11.5px] font-bold tracking-[.06em] text-ink/70 uppercase">Featured image</span>
          <Controller
            control={form.control}
            name="image"
            render={({ field }) => (
              <ImageUploader value={field.value} onChange={field.onChange} folder="blog" error={errors.image?.message} />
            )}
          />
        </div>

        <Field label="Author" hint="Shown as Maa Kali Hardware on the site.">
          <input type="text" {...form.register("author")} className={inputClass()} placeholder="Maa Kali Hardware" />
        </Field>

        <div className="flex flex-col gap-1.5">
          <span className="text-[11.5px] font-bold tracking-[.06em] text-ink/70 uppercase">Tags</span>
          <div className="flex gap-2">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addTag();
                }
              }}
              className={`${inputClass()} flex-1`}
              placeholder="e.g. plumbing"
            />
            <button type="button" onClick={addTag} className="bg-forest hover:bg-ink text-white px-3 transition-colors" aria-label="Add tag">
              <Plus size={16} />
            </button>
          </div>
          <div className="flex flex-wrap gap-2 mt-1">
            {tags.map((tag) => (
              <span key={tag} className="bg-offwhite border border-border-light pl-2.5 pr-1 py-1 flex items-center gap-1 text-[13px]">
                {tag}
                <button
                  type="button"
                  aria-label={`Remove ${tag}`}
                  onClick={() => form.setValue("tags", tags.filter((t) => t !== tag), { shouldDirty: true })}
                  className="text-body-muted hover:text-red-600"
                >
                  <X size={13} />
                </button>
              </span>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
};

export default BlogForm;
