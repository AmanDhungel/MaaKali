"use client";
import { useEffect } from "react";
import axios from "axios";
import { useParams, useRouter } from "next/navigation";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import { useQueryClient } from "@tanstack/react-query";
import BlogForm from "./BlogForm";
import { GETSingleBlog, UpdateBlog } from "@/services/blog.services";
import { BlogFormType, BlogPostFormProps } from "@/types/blog.types";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { buttonClass, PageLoader } from "@/components/admin/ui";
import { KEY } from "@/lib/Keys";

const EditBlog = () => {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data, isLoading } = GETSingleBlog(params?.id ?? "");
  const { mutate, isPending } = UpdateBlog(params?.id ?? "");

  const form = useForm<BlogPostFormProps>({ resolver: zodResolver(BlogFormType) });

  useEffect(() => {
    if (data) {
      form.reset({
        title: data.title ?? "",
        excerpt: data.excerpt ?? "",
        description: data.description ?? "",
        author: data.author ?? "Maa Kali Hardware",
        tags: Array.isArray(data.tags) ? data.tags : [],
        image: data.image ?? "",
      });
    }
  }, [data, form]);

  const onSubmit = (formData: BlogPostFormProps) => {
    mutate(formData, {
      onSuccess: () => {
        toast.success("Blog post updated");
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
      <AdminPageHeader eyebrow="CONTENT" title="Edit blog post" />
      {isLoading || !data ? (
        <PageLoader />
      ) : (
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="bg-white border border-border-light p-6 md:p-8">
            <BlogForm />
            <div className="mt-8 flex gap-3">
              <button type="submit" disabled={isPending} className={buttonClass.primary}>
                {isPending ? "Saving…" : "Save changes"}
              </button>
              <button type="button" className={buttonClass.secondary} onClick={() => router.push("/admin/blog")}>
                Cancel
              </button>
            </div>
          </form>
        </FormProvider>
      )}
    </div>
  );
};

export default EditBlog;
