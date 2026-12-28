import { verifyLogin } from "@/be/auth.util";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const { username, password } = body;

    if (!username || !password) {
      return NextResponse.json({ success: false, message: "Username and password are required" }, { status: 400 });
    }

    try {
      const payload = verifyLogin({ username, password });

      (await cookies()).set("our-token", "1234567890", {
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        path: "/",
        expires: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
      });

      return NextResponse.json(
        { success: true, message: "Login successful", payload: { user: payload.user } },
        // {
        //   status: 200,
        //   headers: {
        //     "Set-Cookie": `our-token=${payload.token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=3600`,
        //   },
        // },
      );
    } catch (error) {
      void error;
      return NextResponse.json({ success: false, message: "Invalid username or password" }, { status: 401 });
    }
  } catch (error) {
    void error;
    return NextResponse.json({ success: false, message: "Invalid JSON body" }, { status: 400 });
  }
}
