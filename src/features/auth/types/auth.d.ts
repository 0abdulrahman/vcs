import { IUser } from "@/features/user/types/user";
import { loginSchema } from "../schemas/login.schema";

export type LoginValues = z.infer<typeof loginSchema>;

export interface LoginResponse {
  user: IUser;
  token: string;
}
