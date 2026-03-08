"use client";

import { db } from "@/lib/firebase";
import { ref, onValue, push, set } from "firebase/database";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function Dashboard({ user }: any) {

  const [docs, setDocs] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState("");
  const router = useRouter();

  useEffect(() => {

    const docsRef = ref(db, "documents");

    const unsub = onValue(docsRef, (snapshot) => {

      const data = snapshot.val();

      if (!data) {
        setDocs([]);
        return;
      }

      const list = Object.entries(data).map(([id, doc]: any) => ({
        id,
        ...doc
      }));

      setDocs(list);

    });

    return () => unsub();

  }, []);

  const createDoc = async () => {

    if (!title.trim()) return;

    const docTitle = title;

    // close modal instantly
    setShowModal(false);
    setTitle("");

    const newRef = push(ref(db, "documents"));

    try {

      await set(newRef, {
        title: docTitle,
        createdBy: user.name,
        createdByUid: user.uid,
        createdAt: Date.now(),
        lastModified: Date.now(),
        lastEditedBy: user.name
      });

      router.push(`/doc/${newRef.key}`);

    } catch (err) {

      console.error("Create document error:", err);

    }
  };

  return (

    <div className="min-h-screen bg-gray-100">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between px-4 sm:px-8 py-5 bg-white shadow gap-3">

        <div className="flex items-center gap-3">

          <div className="w-9 h-9 bg-blue-100 text-blue-600 flex items-center justify-center rounded-lg font-bold">
            TM
          </div>

          <h1 className="text-xl font-semibold text-gray-900">
            Trademarkia Sheets
          </h1>

        </div>

        <div className="flex items-center gap-4">

          <button
            onClick={() => setShowModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            + New Workbook
          </button>

          <div className="w-9 h-9 rounded-full bg-gray-300 flex items-center justify-center text-sm font-semibold">
            {user.name?.charAt(0)}
          </div>

        </div>

      </div>


      {/* Documents */}
      <div className="p-4 sm:p-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

        {docs.map((doc) => (

          <div
            key={doc.id}
            className="bg-white p-5 rounded-xl shadow hover:shadow-md cursor-pointer transition"
            onClick={() => router.push(`/doc/${doc.id}`)}
          >

            <div className="font-semibold text-lg text-gray-900">
              {doc.title}
            </div>

            <div className="text-sm text-gray-700 sm:text-gray-500 mt-1">
              Created by {doc.createdBy}
            </div>

            <div className="text-sm text-gray-600 sm:text-gray-400 mt-2">
              Last modified: {new Date(doc.lastModified).toLocaleString()}
            </div>

          </div>

        ))}

      </div>


      {/* Create Workbook Modal */}
      {showModal && (

        <div className="fixed inset-0 bg-black/40 flex items-center justify-center px-4">

          <div className="bg-white p-6 rounded-xl w-full max-w-[400px] shadow-xl">

            <h2 className="text-lg font-semibold mb-4 text-gray-900">
              Create new workbook
            </h2>

            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Workbook name"
              className="w-full border rounded-lg p-3 mb-5"
            />

            <div className="flex justify-end gap-3">

              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 bg-gray-200 rounded"
              >
                Cancel
              </button>

              <button
                onClick={createDoc}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Create
              </button>

            </div>

          </div>

        </div>

      )}

    </div>

  );

}