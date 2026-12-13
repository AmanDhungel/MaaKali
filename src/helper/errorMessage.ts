import axios from "axios";

/** The message our API sent back, for toasts; a generic one otherwise. */
export function errorMessage(error: unknown, fallback = "Something went wrong. Please try again.") {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { error?: string; message?: string } | undefined;
    if (error.response?.status === 401) return "Your session has expired. Please log in again.";
    return data?.error || data?.message || fallback;
  }
  return error instanceof Error && error.message ? error.message : fallback;
}
