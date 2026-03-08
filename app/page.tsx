"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import UserIdentity from "@/components/UserIdentity";

export default function Home() {

  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {

    const stored = sessionStorage.getItem("user");

    if (stored) {
      router.push("/dashboard");
    }

  }, [router]);

  if (!user) {
    return <UserIdentity onJoin={setUser} />;
  }

  return null;
}