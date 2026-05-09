
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import LoginPage from "./login/page";
import { useUser } from "./context/UserContext";

export default function Main() {
  const router = useRouter();
  const { currentUser, isLoading } = useUser();

  useEffect(() => {
    if (!isLoading && !currentUser) {
      router.push("/login");
    }
  }, [currentUser, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-100">
        <p className="text-gray-600">Loading...</p>
      </div>
    );
  }

  if (!currentUser) {
    return null;
  }

  return (
    <main className="flex justify-center items-center min-h-screen bg-gray-100">
      {/* <GettingUsers /> */}
      <LoginPage/>
    </main>
  );
}