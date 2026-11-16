"use server";

import { put } from "@vercel/blob";
import { fileTypeFromBlob } from "file-type";


const MAX_FILE_SIZE = 1 * 1024 * 1024;

const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];



export async function uploadToVercelBlob(formData: FormData) {
  const file = formData.get("file");


  if (!(file instanceof File)) {
    throw new Error("No valid file provided.");
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error("Image must be smaller than 4.5MB.");
  }

  
  const detectedType = await fileTypeFromBlob(file);

  if (!detectedType) {
    throw new Error("Could not determine the file type.");
  }

  if (!ACCEPTED_IMAGE_TYPES.includes(detectedType.mime)) {
    throw new Error("Only JPG, PNG, and WEBP images are allowed.");
  }

  const filename = `profiles/${crypto.randomUUID()}.${detectedType.ext}`;

  const blob = await put(filename, file, {
    access: "public",
  });

  return blob.url;
}