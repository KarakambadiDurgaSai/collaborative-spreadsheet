"use client";

import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { ref, set, onValue, onDisconnect } from "firebase/database";
import { evaluateFormula } from "@/utils/formula";

const ROWS = 50;
const COLS = 26;

function colLetter(i: number) {
  return String.fromCharCode(65 + i);
}

type Cell = {
  value: string;
  bold?: boolean;
  italic?: boolean;
  color?: string;
};

type Props = {
  docId: string;
  user: { uid: string; name: string; color: string };
};

export default function Spreadsheet({ docId, user }: Props) {

  const [cells, setCells] = useState<Record<string, Cell>>({});
  const [users, setUsers] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [formulaValue, setFormulaValue] = useState("");
  const [showColorPicker, setShowColorPicker] = useState(false);

  useEffect(() => {
    const r = ref(db, `cells/${docId}`);

    const unsub = onValue(r, (snap) => {
      setCells(snap.val() || {});
    });

    return () => unsub();
  }, [docId]);

  useEffect(() => {
    const p = ref(db, `presence/${docId}/${user.uid}`);

    set(p, { name: user.name, color: user.color });

    onDisconnect(p).remove();
  }, [docId, user]);

  useEffect(() => {
    const r = ref(db, `presence/${docId}`);

    const unsub = onValue(r, (snap) => {
      const data = snap.val();

      if (!data) {
        setUsers([]);
        return;
      }

      setUsers(Object.values(data));
    });

    return () => unsub();
  }, [docId]);

  function saveCells(updated: Record<string, Cell>) {

    setSaving(true);
    setCells(updated);

    set(ref(db, `cells/${docId}`), updated)
      .then(() => setSaving(false));

  }

  function change(row: number, col: number, value: string) {

    const key = `${row}-${col}`;

    const updated = {
      ...cells,
      [key]: { ...(cells[key] || {}), value }
    };

    saveCells(updated);

  }

  function updateFormula(value: string) {

    if (!selected) return;

    const updated = {
      ...cells,
      [selected]: { ...(cells[selected] || {}), value }
    };

    setFormulaValue(value);
    saveCells(updated);

  }

  function applyFormula(row: number, col: number) {

    const key = `${row}-${col}`;
    const cell = cells[key];

    if (!cell?.value?.startsWith("=")) return;

    const result = evaluateFormula(cell.value, cells);

    const updated = {
      ...cells,
      [key]: { ...cell, value: String(result) }
    };

    saveCells(updated);

  }

  function format(type: "bold" | "italic" | "color", val?: string) {

    if (!selected) return;

    const current = cells[selected] || { value: "" };

    const updated = {
      ...cells,
      [selected]: {
        ...current,
        [type]: val ?? !current[type as keyof Cell]
      }
    };

    saveCells(updated);

  }

  function exportCSV() {

    let csv = "";

    for (let r = 0; r < ROWS; r++) {

      const row: string[] = [];

      for (let c = 0; c < COLS; c++) {

        const key = `${r}-${c}`;
        row.push(cells[key]?.value || "");

      }

      csv += row.join(",") + "\n";

    }

    const blob = new Blob([csv]);
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "spreadsheet.csv";
    a.click();

  }

  return (

    <div className="h-screen flex flex-col">

      {/* HEADER */}
    
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between px-2 sm:px-4 py-2 bg-white mb-2 gap-2">

        <div className="flex items-center gap-3">

          <div className="w-9 h-9 bg-blue-600 text-white flex items-center justify-center rounded font-bold">
            TM
          </div>

          <div>
            <h1 className="text-base font-semibold text-gray-900">
              Trademarkia Sheets
            </h1>

            <p className="text-[13px] text-gray-700 sm:text-gray-500">
              Workbook · {docId}
            </p>
          </div>

        </div>

        <div className="flex items-center gap-4">

          <div
            className="w-8 h-8 rounded-full text-white flex items-center justify-center text-sm"
            style={{ background: user.color }}
          >
            {user.name[0]}
          </div>

          <span className="text-base text-gray-900 sm:text-gray-700">
            {user.name}
          </span>

          <div className="text-sm px-2 py-[2px] rounded-full bg-green-100 text-green-700">
            {saving ? "Saving..." : "All changes saved"}
          </div>

        </div>

      </div>

     {/* ACTIVE USERS */}

<div className="px-3 sm:px-4 py-3 bg-white border border-gray-300 rounded-md mx-2 mb-3">

  <div className="text-sm font-semibold text-gray-600 mb-2">
    Active Users
  </div>

  <div className="flex flex-wrap gap-2">

    {users.map((u: any, i) => (

      <div
        key={i}
        className="px-3 py-1 text-sm text-white rounded-md"
        style={{ background: u.color }}
      >
        {u.name}
      </div>

    ))}

  </div>

</div>

      {/* TOOLBAR */}

      <div className="flex flex-wrap items-center justify-between px-2 sm:px-4 py-2 bg-gray-100 mb-4 gap-2">

        <div className="flex items-center gap-4">

          <button
            onClick={() => format("bold")}
            className="w-8 h-8 flex items-center justify-center border rounded bg-white hover:bg-gray-100 font-bold text-sm"
          >
            B
          </button>

          <button
            onClick={() => format("italic")}
            className="w-8 h-8 flex items-center justify-center border rounded bg-white hover:bg-gray-100 italic text-sm"
          >
            I
          </button>

          <div className="relative">

          <button
          onClick={() => setShowColorPicker(!showColorPicker)}
          className="w-8 h-8 border rounded flex items-center justify-center bg-white hover:bg-gray-100"
          >
          A
          </button>

          {showColorPicker && (

          <div className="absolute top-9 left-0 bg-white shadow-lg border rounded-md p-3 grid grid-cols-10 gap-2 z-50 w-[260px]">

          {[
          "#000000","#444444","#666666","#999999","#cccccc","#dddddd","#eeeeee","#ffffff",
          "#ff0000","#ff9900","#ffff00","#00ff00","#00ffff","#0000ff","#9900ff","#ff00ff",
          "#f4cccc","#fce5cd","#fff2cc","#d9ead3","#d0e0e3","#cfe2f3","#d9d2e9","#ead1dc",
          "#ea9999","#f9cb9c","#ffe599","#b6d7a8","#a2c4c9","#9fc5e8","#b4a7d6","#d5a6bd",
          "#e06666","#f6b26b","#ffd966","#93c47d","#76a5af","#6fa8dc","#8e7cc3","#c27ba0",
          "#cc0000","#e69138","#f1c232","#6aa84f","#45818e","#3d85c6","#674ea7","#a64d79"
          ].map((color) => (

          <button
          key={color}
          onClick={() => {
          format("color", color);
          setShowColorPicker(false);
          }}
          className="w-6 h-6 rounded-full border hover:scale-110 transition"
          style={{ background: color }}
          />

          ))}

          </div>

          )}

          </div>

        </div>

        <button
          onClick={exportCSV}
          className="px-4 py-2 text-base bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Export CSV
        </button>

      </div>

      {/* FORMULA BAR */}

      <div className="flex items-center gap-3 px-2 py-[2px] bg-white mb-4">

        <div className="w-10 h-8 flex items-center justify-center border rounded text-xs bg-gray-50">

          {selected
            ? `${colLetter(Number(selected.split("-")[1]))}${Number(selected.split("-")[0]) + 1}`
            : ""}

        </div>

        <span className="text-gray-500 text-base font-medium">
          fx
        </span>

        <input
          value={formulaValue}
          onChange={(e) => updateFormula(e.target.value)}
          placeholder="Enter value or formula"
          className="w-full sm:w-[650px] h-8 border rounded px-3 text-xs outline-none focus:ring-1 focus:ring-blue-400"
        />

      </div>

      {/* TABLE */}

      <div className="flex-1 overflow-auto px-2 sm:px-4 py-4">

        <table className="border-collapse text-[12px] min-w-[800px]">

          <thead>

            <tr>

              <th className="w-8 border bg-gray-100"></th>

              {Array.from({ length: COLS }).map((_, c) => (

                <th
                  key={c}
                  className="border bg-gray-100 w-[90px] py-[4px]"
                >
                  {colLetter(c)}
                </th>

              ))}

            </tr>

          </thead>

          <tbody>

            {Array.from({ length: ROWS }).map((_, r) => (

              <tr key={r} className="h-8">

                <td className="border bg-gray-50 text-center w-8 text-[11px]">
                  {r + 1}
                </td>

                {Array.from({ length: COLS }).map((_, c) => {

                  const key = `${r}-${c}`;
                  const cell = cells[key] || { value: "" };

                  return (

                    <td key={c} className="border">

                      <input
                        value={cell.value || ""}
                        className="w-full h-8 px-2 text-[12px] outline-none"

                        style={{
                          fontWeight: cell.bold ? "bold" : "normal",
                          fontStyle: cell.italic ? "italic" : "normal",
                          color: cell.color || "black"
                        }}

                        onFocus={() => {
                          setSelected(key);
                          setFormulaValue(cell.value || "");
                        }}

                        onChange={(e) =>
                          change(r, c, e.target.value)
                        }

                        onBlur={() =>
                          applyFormula(r, c)
                        }

                      />

                    </td>

                  );

                })}

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </div>

  );

}