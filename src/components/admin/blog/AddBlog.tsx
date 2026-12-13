"use client";
import axios from "axios";
import { useRouter } from "next/navigation";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { AddBlogPost } from "@/services/blog.services";
import BlogForm from "./BlogForm";
import { BlogFormType, BlogPostFormProps } from "@/types/blog.types";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { buttonClass } from "@/components/admin/ui";
import { KEY } from "@/lib/Keys";

const AddBlog = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { mutate, isPending } = AddBlogPost();
  const form = useForm<BlogPostFormProps>({
    resolver: zodResolver(BlogFormType),
    defaultValues: { title: "", excerpt: "", description: "", author: "Maa Kali Hardware", tags: [], image: "" },
  });

  const onSubmit = (data: BlogPostFormProps) => {
    mutate(data, {
      onSuccess: () => {
        toast.success("Blog post published");
        queryClient.invalidateQueries({ queryKey: [KEY.Blog] });
        router.push("/admin/blog");
      },
      onError: (error) => {
        toast.error(axios.isAxiosError(error) ? error.response?.data?.error ?? "Something went wrong" : "Something went wrong");
      },
    });
  };

  return (
    <div>
      <AdminPageHeader eyebrow="CONTENT" title="New blog post" />
      <FormProvider {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="bg-white border border-border-light p-6 md:p-8">
          <BlogForm />
          <div className="mt-8 flex gap-3">
            <button type="submit" disabled={isPending} className={buttonClass.primary}>
              {isPending ? "Publishing…" : "Publish post"}
            </button>
            <button type="button" className={buttonClass.secondary} onClick={() => router.push("/admin/blog")}>
              Cancel
            </button>
          </div>
        </form>
      </FormProvider>
    </div>
  );
};

export default AddBlog;
