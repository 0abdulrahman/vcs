import { cookies } from "next/headers";
import "server-only";
import { decode, encode, JWT } from "next-auth/jwt";

const cookieName = process.env.NODE_ENV === "development" ? "next-auth.session-token" : "__Secure-next-auth.session-token";

export async function getToken() {
  const cookieStore = await cookies();
  const token = cookieStore.get(cookieName)?.value;

  try {
    const jwt = await decode({
      token,
      secret: process.env.NEXTAUTH_SECRET!,
    });

    return jwt;
  } catch (error) {
    void error;

    return null;
  }
}

export async function setToken(token: JWT) {
  const cookieStore = await cookies();

  try {
    const encodedToken = await encode({
      token,
      maxAge: 60 * 60 * 24 * 7, // 7 days,
      secret: process.env.NEXTAUTH_SECRET!,
    });

    cookieStore.set(cookieName, encodedToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      expires: new Date(Date.now() + 60 * 60 * 24 * 7 * 1000), // 7 days
    });
  } catch (error) {
    console.log(error);

    throw new Error("Failed to set token");
  }
}
