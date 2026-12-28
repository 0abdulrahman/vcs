import { ApiResponse } from "@/shared/types/api";
import { LoginResponse, LoginValues } from "../types/auth";

export async function loginApi(values: LoginValues) {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API}/auth/login`, {
    method: "POST",
    body: JSON.stringify(values),
    headers: {
      "Content-Type": "application/json",
    },
  });

  const payload: ApiResponse<LoginResponse> = await response.json();

  return payload;
}
