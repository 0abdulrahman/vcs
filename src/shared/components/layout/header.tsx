"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";

export default function Header() {
  // const session = await getServerSession(authOptions);
  // const token = await getToken();

  // console.log("HEADER JWT TOKEN: ", token);

  const { data: session, update } = useSession();

  /**
   * Three ways to get the user session:-
   * 1) useSession hook
   * 2) getServerSession function
   * 3) getSession function
   */

  return (
    <header className="flex w-full fixed h-12 items-center top-0 left-0 bg-white z-10 text-black">
      <nav className="flex-1 flex justify-center gap-4">
        <Link href="/">Home</Link>
        <Link href="/products" className="font-mono">
          Products
        </Link>
      </nav>

      {session ? (
        <div>
          <span>Welcome, {session?.user.firstName}</span>{" "}
          <button className="text-red-500 cursor-pointer" onClick={() => signOut()}>
            Logout
          </button>
        </div>
      ) : (
        <Button variant="link" render={() => <Link href="/login">Login</Link>} />
      )}
    </header>
  );
}
