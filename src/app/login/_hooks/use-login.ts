import { CALLBACK_URL_PARAM } from "@/features/auth/constants/auth.constant";
import { LoginValues } from "@/features/auth/types/auth";
import { useMutation } from "@tanstack/react-query";
import { signIn } from "next-auth/react";

export default function useLogin() {
  return useMutation({
    mutationFn: async (values: LoginValues) => {
      const response = await signIn("credentials", {
        username: values.username,
        password: values.password,
        redirect: false,
      });

      if (response?.error) {
        throw new Error(response.error);
      }

      // useSearchParams()
      const callbackUrl = new URLSearchParams(location.search).get(CALLBACK_URL_PARAM) || "/";

      // Soft navigation
      // router.replace(callbackUrl)

      location.href = callbackUrl;

      return response;
    },
  });
}
