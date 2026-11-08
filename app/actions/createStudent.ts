"use server";


import { db } from "@/db";
import {  usersTable } from "@/db/schema/index";
import { eq } from "drizzle-orm";
import { hash } from "bcrypt";

import z from "zod";

const createUserSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  email: z.string().email("Please enter a valid email address."),
  age: z.coerce.number().min(16, "Age must be at least 16.").max(120, "Please enter a valid age."),
  phone: z.string().min(7, "Invalid phone number.").regex(/^[+]*[(]?[0-9]{1,4}[)]?[-\s./0-9]*$/, "Invalid phone number format."),
  image: z.string(),
  year: z.coerce.number().int().min(1, "Year must be at least 1"),

  password: z
    .string()
    .min(8, "Password must contain at least 8 characters")
    .refine(
      (password) => Buffer.byteLength(password, "utf8") <= 72,
      "Password must not exceed 72 bytes"
    ),
});

export async function createUser(input: unknown) {
  // 1. Validate the input on the server
  const result = createUserSchema.safeParse(input);

  if (!result.success) {
  console.error("Validation errors:", result.error.issues);

  return {
    success: false as const,
    error: result.error.issues
      .map((issue) => {
        const field = issue.path.join(".") || "input";
        return `${field}: ${issue.message}`;
      })
      .join("; "),
  };
}

  const data = result.data;

  try {
    // 2. Check whether the email is already registered
    const existingUser = await db
      .select({ id: usersTable.id })
      .from(usersTable)
      .where(eq(usersTable.email, data.email))
      .limit(1);

    if (existingUser.length > 0) {
      return {
        success: false as const,
        error: "An account with this email already exists.",
      };
    }

    // 3. Hash the password before storing it
    const passwordHash = await hash(data.password, 12);

    // 4. Create the user
    const [user] = await db
      .insert(usersTable)
      .values({
        name: data.name,
        age: data.age,
        email: data.email,
        phone: data.phone?.trim() || null,
        profileUrl: data.image || null,
        year: data.year,
        passwordHash,
      })
      .returning({
        id: usersTable.id,
        userCode: usersTable.userCode,
        name: usersTable.name,
        age: usersTable.age,
        email: usersTable.email,
        phone: usersTable.phone,
        profileUrl: usersTable.profileUrl,
        year: usersTable.year,
      });

    // 5. Return safe user data, never the password hash
    return {
      success: true as const,
      user,
    };
  } catch (error) {
    const dbError = error as {
      code?: string;
      constraint?: string;
    };

    // Handle unique-constraint violations, including concurrent requests
    if (dbError.code === "23505") {
      if (dbError.constraint?.includes("email")) {
        return {
          success: false as const,
          error: "An account with this email already exists.",
        };
      }

      return {
        success: false as const,
        error: "A user with one of these unique values already exists.",
      };
    }

    // Log the details on the server, not to the client
    console.error("Failed to create user:", error);

    return {
      success: false as const,
      error: "Could not create the user. Please try again.",
    };
  }
}