"use client";

import { useState, useEffect } from "react";
import { auth, googleProvider, db } from "@/lib/firebase";
import { signInWithPopup } from "firebase/auth";
import { ref, set } from "firebase/database";
import { useRouter } from "next/navigation";

function generateColor() {
  const colors = [
    "#FF5733",
    "#33FF57",
    "#4287F5",
    "#FF33A8",
    "#A833FF",
    "#33FFF3",
    "#FF8C00",
    "#00C2FF"
  ];

  return colors[Math.floor(Math.random() * colors.length)];
}

export default function UserIdentity({ onJoin }: any) {

  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  // if already logged in go to dashboard
  useEffect(() => {

    const stored = sessionStorage.getItem("user");

    if (stored) {
      router.push("/dashboard");
    }

  }, [router]);

  const join = async () => {

    if (!name.trim()) {
      setError("Display name required");
      return;
    }

    setError("");

    try {

      setLoading(true);

      const result = await signInWithPopup(auth, googleProvider);

      const uid = result.user.uid;

      const user = {
        uid,
        name,
        color: generateColor()
      };

      // store user session
      sessionStorage.setItem("user", JSON.stringify(user));

      // save user in database
      await set(ref(db, `users/${uid}`), user);

      onJoin(user);

      // redirect immediately
      router.push("/dashboard");

    } catch (err) {

      console.error(err);
      setError("Google sign-in failed");

    }

    setLoading(false);
  };

  return (

    <div className="flex items-center justify-center min-h-screen px-4 bg-gradient-to-br from-gray-100 to-gray-200">

      <div className="bg-white shadow-2xl rounded-2xl p-8 sm:p-10 w-full max-w-[420px] text-center">

        {/* Logo */}
        <div className="flex justify-center mb-4">
          <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-blue-100 text-blue-600 font-bold">
            TM
          </div>
        </div>

        {/* Title */}
        <h1 className="text-2xl font-semibold mb-2 text-gray-900">
          Trademarkia Sheets
        </h1>

        <p className="text-gray-700 sm:text-gray-500 mb-8">
          Collaborate on trademark workbooks
        </p>

        {/* Input */}
        <div className="text-left mb-5">

          <label className="text-sm text-gray-700 sm:text-gray-600">
            Display Name
          </label>

          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your display name"
            className="w-full border border-gray-300 rounded-lg p-3 mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          {error && (
            <p className="text-red-500 text-sm mt-1">
              {error}
            </p>
          )}

        </div>

        {/* Google Button */}
        <button
          onClick={join}
          disabled={loading}
          className="flex items-center justify-center gap-3 w-full bg-blue-600 hover:bg-blue-700 transition text-white p-3 rounded-lg font-medium shadow"
        >

          <img
            src="https://www.svgrepo.com/show/475656/google-color.svg"
            className="w-5 h-5"
          />

          {loading ? "Signing in..." : "Sign in with Google"}

        </button>

      </div>

    </div>
  );
}