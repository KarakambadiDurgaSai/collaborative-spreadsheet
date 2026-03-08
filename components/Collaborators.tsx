"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { ref, onValue } from "firebase/database";

type CollaboratorsProps = {
  docId: string;
};

export default function Collaborators({ docId }: CollaboratorsProps) {

  const [users, setUsers] = useState<any>({});

  useEffect(() => {

    const presenceRef = ref(db, `presence/${docId}`);

    const unsubscribe = onValue(presenceRef, (snapshot) => {

      const data = snapshot.val() || {};
      setUsers(data);

    });

    return () => unsubscribe();

  }, [docId]);

  return (

    <div style={{ padding: 10 }}>

      <h3>Collaborators</h3>

      {Object.entries(users).map(([uid, user]: any) => (

        <div key={uid} style={{ display: "flex", alignItems: "center" }}>

          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              background: user.color,
              marginRight: 8
            }}
          />

          {user.name}

        </div>

      ))}

    </div>

  );
}