"use server";

import { del } from "@vercel/blob";





export async function deleteOldProfileImage(url: string | null) {
  if (!url) return;

  try {
    const parsedUrl = new URL(url);

    // Only attempt cleanup for URLs belonging to Vercel Blob.
    if (
      parsedUrl.protocol === "https:" &&
      parsedUrl.hostname.endsWith(
        ".public.blob.vercel-storage.com"
      )
    ) {
      await del(url);
    }
  } catch (error) {
    // The profile update may already have succeeded.
    console.error("Failed to delete old profile image:", error);
  }
}