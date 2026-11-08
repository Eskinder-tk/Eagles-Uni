"use server";

import { del } from "@vercel/blob";

import { db } from "@/db";
import {  usersTable } from "@/db/schema/index";
import { eq, and, ne } from "drizzle-orm";

import {  verifySession } from '@/lib/session';

import z from "zod";
import { uploadToVercelBlob } from "./uploadToVercelBlob";
import { deleteOldProfileImage } from "./deleteOldProfileImage"




function isUniqueConstraintError(error: unknown): boolean {
  let current: unknown = error;

  while (current && typeof current === "object") {
    if ("code" in current && current.code === "23505") {
      return true;
    }

    current = "cause" in current ? current.cause : undefined;
  }

  return false;
}






const profileSchema = z.object({
  fullName: z.string().trim().min(2).max(150),
  email: z
    .string()
    .trim()
    .email()
    .max(254),
  phone: z
    .string()
    .trim()
    .max(30)
    .refine(
      (phone) => phone === "" || /^[+0-9()\s-]+$/.test(phone),
      "Enter a valid phone number."
    )
    .transform((phone) => phone || null),
});





export async function updateStudentProfile(formData: FormData) {
  let newBlobUrl: string | null = null;
  let databaseUpdated = false;

  try {
    // 1. Authenticate the current student.
    const session = await verifySession();
    const userId = session?.account?.id;

    if (!session || session.role !== "user" || !userId) {
      return {
        success: false,
        message: "You must be signed in as a student.",
      };
    }

    // 2. Validate the submitted text fields.
    const parsed = profileSchema.safeParse({
      fullName: formData.get("fullName"),
      email: formData.get("email"),
      phone: formData.get("phone") ?? "",
    });

    if (!parsed.success) {
      return {
        success: false,
        message:
          parsed.error.issues[0]?.message ??
          "Please check your profile information.",
      };
    }

    const { fullName, email, phone } = parsed.data;

    // 3. Retrieve the current student's record.
    const [currentStudent] = await db
      .select({
        id: usersTable.id,
        profileUrl: usersTable.profileUrl,
      })
      .from(usersTable)
      .where(eq(usersTable.id, userId))
      .limit(1);

    if (!currentStudent) {
      return {
        success: false,
        message: "Student account not found.",
      };
    }

    // 4. Check whether another student uses this email.
    const [existingEmail] = await db
      .select({ id: usersTable.id })
      .from(usersTable)
      .where(
        and(
          eq(usersTable.email, email),
          ne(usersTable.id, userId)
        )
      )
      .limit(1);

    if (existingEmail) {
      return {
        success: false,
        message: "This email address is already in use.",
      };
    }

    // 5. Read the submitted profile image.
    const imageEntry = formData.get("profileImage");

    if (imageEntry !== null && !(imageEntry instanceof File)) {
      return {
        success: false,
        message: "Invalid profile image.",
      };
    }

    const imageFile =
      imageEntry instanceof File ? imageEntry : null;

    const removeImage =
      formData.get("removeProfileImage") === "true";

    if (removeImage && imageFile) {
      return {
        success: false,
        message: "Choose a new photo or remove the existing one.",
      };
    }

    // 6. Upload a new image using YOUR existing helper.
    if (imageFile) {
      const imageFormData = new FormData();

      // Your helper expects the field to be named "file".
      imageFormData.set("file", imageFile);

      newBlobUrl = await uploadToVercelBlob(imageFormData);
    }

    // 7. Decide which image URL should be saved.
    const nextProfileUrl = removeImage
      ? null
      : newBlobUrl ?? currentStudent.profileUrl;

    // 8. Update only fields the student is allowed to edit.
    const updatedRows = await db
      .update(usersTable)
      .set({
        name: fullName,
        email,
        phone,
        profileUrl: nextProfileUrl,
      })
      .where(eq(usersTable.id, userId))
      .returning({ id: usersTable.id });

    if (updatedRows.length === 0) {
      return {
        success: false,
        message: "Student account not found.",
      };
    }

    databaseUpdated = true;

    // 9. Delete the previous image only after the DB update succeeds.
    if (
      currentStudent.profileUrl &&
      currentStudent.profileUrl !== nextProfileUrl
    ) {
      await deleteOldProfileImage(currentStudent.profileUrl);
    }

    return {
      success: true,
      message: "Your profile has been updated successfully.",
    };
  } catch (error) {
    // Remove the newly uploaded image if the DB update failed.
    if (newBlobUrl && !databaseUpdated) {
      try {
        await del(newBlobUrl);
      } catch (cleanupError) {
        console.error(
          "Failed to clean up new profile image:",
          cleanupError
        );
      }
    }

    if (isUniqueConstraintError(error)) {
      return {
        success: false,
        message: "This email address is already in use.",
      };
    }

    // Show expected upload validation messages without exposing
    // database or infrastructure errors to the browser.
    const safeUploadMessages = [
      "No valid file provided.",
      "Image must be smaller than 4.5MB.",
      "Could not determine the file type.",
      "Only JPG, PNG, and WEBP images are allowed.",
    ];

    if (
      error instanceof Error &&
      safeUploadMessages.includes(error.message)
    ) {
      return {
        success: false,
        message: error.message,
      };
    }

    console.error("updateStudentProfile failed:", error);

    return {
      success: false,
      message: "Unable to update your profile. Please try again.",
    };
  }
}