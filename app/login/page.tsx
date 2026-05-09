"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useUser } from "../context/UserContext";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");

  const router = useRouter();
  const { loginUser } = useUser();

  const handleLogin = () => {
    const trimmedUsername = username.trim();

    if (!trimmedUsername) {
      setError("Username cannot be empty");
      return;
    }

    if (trimmedUsername.length < 2) {
      setError("Username must be at least 2 characters");
      return;
    }

    loginUser(trimmedUsername);
    router.push("/");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleLogin();
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-500 to-purple-600 flex items-center justify-center">
      <div className="bg-white rounded-xl shadow-2xl p-8 w-96">
        <h1 className="text-4xl font-bold text-center mb-2 text-gray-800">
          Chat App
        </h1>

        <p className="text-center text-gray-600 mb-8">
          Welcome! Enter your username to get started
        </p>

        <div className="space-y-4">
          <div>
            <input
              type="text"
              value={username}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                setUsername(e.target.value);
                setError("");
              }}
              onKeyDown={handleKeyDown}
              placeholder="Enter your username"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 transition"
            />
          </div>

          {error && (
            <p className="text-red-500 text-sm text-center">
              {error}
            </p>
          )}

          <Link href="/usersToShow">
          <button
            onClick={handleLogin}
            className="w-full bg-blue-500 text-white py-3 rounded-lg font-semibold hover:bg-blue-600 transition transform hover:scale-105"
          >
            Login
          </button>
          </Link>
        </div>

        <p className="text-gray-500 text-sm text-center mt-6">
          Enter any username • No password required
        </p>
      </div>
    </div>
  );
}