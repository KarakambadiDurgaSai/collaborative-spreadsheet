"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Spreadsheet from "@/components/Spreadsheet";

export default function DocumentPage() {

  const params = useParams();
  const router = useRouter();

  const docId = params?.docId as string;

  const [user, setUser] = useState<any>(null);

  useEffect(() => {

    const stored = sessionStorage.getItem("user");

    if (!stored) {
      router.push("/");
      return;
    }

    setUser(JSON.parse(stored));

  }, [router]);

  if (!user) {
    return <div className="p-6">Loading user...</div>;
  }

  return (

    <div className="px-2 sm:px-6 py-4">

      <Spreadsheet
        docId={docId}
        user={user}
      />

    </div>

  );
}