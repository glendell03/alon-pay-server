import { z } from "zod";

export const UserSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email format"),
  createdAt: z.string().datetime().optional(),
});

export const CreateUserSchema = z.object({
  name: z.string().min(1, "Name is required").max(100, "Name is too long"),
  email: z.string().email("Invalid email format"),
});

export const UpdateUserSchema = z.object({
  name: z.string().min(1, "Name is required").max(100, "Name is too long")
    .optional(),
  email: z.string().email("Invalid email format").optional(),
});

export const UserParamsSchema = z.object({
  id: z.string().regex(/^\d+$/, "ID must be a number").transform(Number),
});

export const UsersListDataSchema = z.object({
  users: z.array(UserSchema),
  total: z.number(),
});

export type User = z.infer<typeof UserSchema>;
export type CreateUser = z.infer<typeof CreateUserSchema>;
export type UpdateUser = z.infer<typeof UpdateUserSchema>;
export type UsersListData = z.infer<typeof UsersListDataSchema>;
