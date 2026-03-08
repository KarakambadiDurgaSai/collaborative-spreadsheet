"use client";

import { useEffect, useState } from "react";
import Dashboard from "@/components/Dashboard";
import UserIdentity from "@/components/UserIdentity";

export default function DashboardPage() {

  const [user, setUser] = useState<any>(null);

  useEffect(() => {

    const stored = sessionStorage.getItem("user");

    if (stored) {
      setUser(JSON.parse(stored));
    }

  }, []);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <UserIdentity onJoin={setUser} />
      </div>
    );
  }

  return <Dashboard user={user} />;
}