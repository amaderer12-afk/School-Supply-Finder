"use client";

import React, { useEffect, useMemo, useState } from "react";

type SupplyItem = { id: string; name: string; checked: boolean };
type TeacherList = { id: string; teacher: string; grade: string; items: SupplyItem[] };
type Kid = { id: string; name: string; lists: TeacherList[] };

const STORAGE_KEY = "ssf_kids_teacher_lists_v1";

function uid() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : String(Date.now() + Math.random());
}

function targetSearchUrl(q: string) {
  return `https://www.target.com/s?searchTerm=${encodeURIComponent(q)}`;
}
function walmartSearchUrl(q: string) {
  return `https://www.walmart.com/search?q=${encodeURIComponent(q)}`;
}

export default function Page() {
  const [kids, setKids] = useState<Kid[]>([]);
  const [selectedKidId, setSelectedKidId] = useState<string>("");
  const [selectedListId, setSelectedListId] = useState<string>("");

  // Inputs
  const [kidName, setKidName] = useState("");
  const [teacherName, setTeacherName] = useState("");
  const [gradeClass, setGradeClass] = useState("");
  const [itemText, setItemText] = useState("");

  // Load/save
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Kid[];
        setKids(parsed);
        // Restore selection if possible
        if (parsed[0]) {
          setSelectedKidId(parsed[0].id);
          if (parsed[0].lists[0]) setSelectedListId(parsed[0].lists[0].id);
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(kids));
    } catch {}
  }, [kids]);

  const selectedKid = useMemo(
    () => kids.find((k) => k.id === selectedKidId) || null,
    [kids, selectedKidId]
  );
  const selectedList = useMemo(() => {
    if (!selectedKid) return null;
    return selectedKid.lists.find((l) => l.id === selectedListId) || null;
  }, [selectedKid, selectedListId]);

  function addKid() {
    const name = kidName.trim();
    if (!name) return;

    const newKid: Kid = { id: uid(), name, lists: [] };
    setKids((prev) => [newKid, ...prev]);
    setKidName("");

    setSelectedKidId(newKid.id);
    setSelectedListId("");
  }

  function addTeacherList() {
    if (!selectedKid) return;
    const teacher = teacherName.trim();
    const grade = gradeClass.trim();
    if (!teacher && !grade) return;

    const newList: TeacherList = {
      id: uid(),
      teacher: teacher || "Teacher",
      grade: grade || "Grade/Class",
      items: [],
    };

    setKids((prev) =>
      prev.map((k) =>
        k.id === selectedKid.id ? { ...k, lists: [newList, ...k.lists] } : k
      )
    );

    setTeacherName("");
    setGradeClass("");
    setSelectedListId(newList.id);
  }

  function addItem() {
    if (!selectedKid || !selectedList) return;
    const name = itemText.trim();
    if (!name) return;

    const newItem: SupplyItem = { id: uid(), name, checked: false };

    setKids((prev) =>
      prev.map((k) => {
        if (k.id !== selectedKid.id) return k;
        return {
          ...k,
          lists: k.lists.map((l) => {
            if (l.id !== selectedList.id) return l;
            return { ...l, items: [newItem, ...l.items] };
          }),
        };
      })
    );

    setItemText("");
  }

  function toggleItem(itemId: string) {
    if (!selectedKid || !selectedList) return;
    setKids((prev) =>
      prev.map((k) => {
        if (k.id !== selectedKid.id) return k;
        return {
          ...k,
          lists: k.lists.map((l) => {
            if (l.id !== selectedList.id) return l;
            return {
              ...l,
              items: l.items.map((it) =>
                it.id === itemId ? { ...it, checked: !it.checked } : it
              ),
            };
          }),
        };
      })
    );
  }

  function removeItem(itemId: string) {
    if (!selectedKid || !selectedList) return;
    setKids((prev) =>
      prev.map((k) => {
        if (k.id !== selectedKid.id) return k;
        return {
          ...k,
          lists: k.lists.map((l) => {
            if (l.id !== selectedList.id) return l;
            return { ...l, items: l.items.filter((it) => it.id !== itemId) };
          }),
        };
      })
    );
  }

  function openAll(store: "target" | "walmart") {
    if (!selectedList) return;
    const itemsToOpen = selectedList.items.filter((it) => !it.checked);
    itemsToOpen.forEach((it) => {
      const url = store === "target" ? targetSearchUrl(it.name) : walmartSearchUrl(it.name);
      window.open(url, "_blank");
    });
  }

  const remainingCount = selectedList
    ? selectedList.items.filter((i) => !i.checked).length
    : 0;

  // Styling helpers
  const bg = "#0b0f16";
  const panel = "rgba(255,255,255,0.06)";
  const border = "1px solid rgba(255,255,255,0.10)";
  const text = "rgba(255,255,255,0.92)";
  const sub = "rgba(255,255,255,0.65)";
  const inputBg = "rgba(0,0,0,0.35)";
  const accent = "#8b5cf6"; // purple-ish like your screenshot button

  return (
    <main
      style={{
        minHeight: "100vh",
        background: bg,
        color: text,
        fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Arial",
        padding: 24,
      }}
    >
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
          <div style={{ fontSize: 22 }}>🎒</div>
          <div>
            <h1 style={{ margin: 0, fontSize: 34, letterSpacing: -0.6 }}>School Supply Finder</h1>
            <div style={{ color: sub, marginTop: 4 }}>
              Multiple kids • Teacher-specific lists • Quick Target/Walmart links • Saves on this device
            </div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "420px 1fr", gap: 16, marginTop: 18 }}>
          {/* Left column */}
          <div
            style={{
              border,
              background: panel,
              borderRadius: 18,
              padding: 16,
            }}
          >
            <h3 style={{ margin: 0, marginBottom: 10 }}>Kids</h3>

            <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
              <input
                value={kidName}
                onChange={(e) => setKidName(e.target.value)}
                placeholder="Add kid (e.g., Peyton)"
                style={{
                  flex: 1,
                  padding: 12,
                  borderRadius: 12,
                  border,
                  background: inputBg,
                  color: text,
                  outline: "none",
                }}
              />
              <button
                onClick={addKid}
                style={{
                  padding: "12px 16px",
                  borderRadius: 12,
                  border: `1px solid ${accent}`,
                  background: accent,
                  color: "white",
                  cursor: "pointer",
                  fontWeight: 700,
                }}
              >
                Add
              </button>
            </div>

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
              {kids.map((k) => (
                <button
                  key={k.id}
                  onClick={() => {
                    setSelectedKidId(k.id);
                    setSelectedListId(k.lists[0]?.id || "");
                  }}
                  style={{
                    padding: "8px 10px",
                    borderRadius: 12,
                    border,
                    background: k.id === selectedKidId ? "rgba(139,92,246,0.25)" : "rgba(255,255,255,0.04)",
                    color: text,
                    cursor: "pointer",
                  }}
                >
                  {k.name}
                </button>
              ))}
              {kids.length === 0 && <div style={{ color: sub }}>No kids yet.</div>}
            </div>

            <h3 style={{ margin: 0, marginBottom: 6 }}>Teacher Lists</h3>
            <div style={{ color: sub, marginBottom: 10 }}>
              {selectedKid ? "Add a teacher list for this kid." : "Select a kid first."}
            </div>

            <div style={{ display: "flex", gap: 10, marginBottom: 10 }}>
              <input
                value={teacherName}
                onChange={(e) => setTeacherName(e.target.value)}
                placeholder="Teacher (e.g., Mrs. Smith)"
                disabled={!selectedKid}
                style={{
                  flex: 1,
                  padding: 12,
                  borderRadius: 12,
                  border,
                  background: inputBg,
                  color: text,
                  outline: "none",
                  opacity: selectedKid ? 1 : 0.5,
                }}
              />
              <button
                onClick={addTeacherList}
                disabled={!selectedKid}
                style={{
                  padding: "12px 16px",
                  borderRadius: 12,
                  border: `1px solid ${accent}`,
                  background: accent,
                  color: "white",
                  cursor: selectedKid ? "pointer" : "not-allowed",
                  fontWeight: 700,
                  opacity: selectedKid ? 1 : 0.5,
                }}
              >
                Add
              </button>
            </div>

            <input
              value={gradeClass}
              onChange={(e) => setGradeClass(e.target.value)}
              placeholder="Grade/Class (e.g., 3rd, K, AP Bio)"
              disabled={!selectedKid}
              style={{
                width: "100%",
                padding: 12,
                borderRadius: 12,
                border,
                background: inputBg,
                color: text,
                outline: "none",
                opacity: selectedKid ? 1 : 0.5,
              }}
            />

            <div style={{ marginTop: 14, display: "flex", gap: 8, flexWrap: "wrap" }}>
              {selectedKid?.lists.map((l) => (
                <button
                  key={l.id}
                  onClick={() => setSelectedListId(l.id)}
                  style={{
                    padding: "8px 10px",
                    borderRadius: 12,
                    border,
                    background: l.id === selectedListId ? "rgba(139,92,246,0.25)" : "rgba(255,255,255,0.04)",
                    color: text,
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  <div style={{ fontWeight: 800 }}>{l.teacher}</div>
                  <div style={{ color: sub, fontSize: 12 }}>{l.grade}</div>
                </button>
              ))}
              {selectedKid && selectedKid.lists.length === 0 && (
                <div style={{ color: sub }}>No teacher lists yet.</div>
              )}
            </div>

            <div style={{ color: sub, fontSize: 12, marginTop: 14 }}>
              Tip: This app saves to your browser (localStorage). If you clear browser data, it resets.
            </div>
          </div>

          {/* Right column */}
          <div
            style={{
              border,
              background: panel,
              borderRadius: 18,
              padding: 16,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center" }}>
              <div>
                <h3 style={{ margin: 0 }}>Selected</h3>
                <div style={{ color: sub, marginTop: 6 }}>
                  {selectedKid && selectedList
                    ? `${selectedKid.name} • ${selectedList.teacher} • ${selectedList.grade}`
                    : "Add a kid to start."}
                </div>
              </div>

              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "flex-end" }}>
                <button
                  onClick={() => openAll("target")}
                  disabled={!selectedList}
                  style={{
                    padding: "10px 12px",
                    borderRadius: 12,
                    border,
                    background: "rgba(255,255,255,0.06)",
                    color: text,
                    cursor: selectedList ? "pointer" : "not-allowed",
                    opacity: selectedList ? 1 : 0.5,
                  }}
                >
                  Open all on Target
                </button>
                <button
                  onClick={() => openAll("walmart")}
                  disabled={!selectedList}
                  style={{
                    padding: "10px 12px",
                    borderRadius: 12,
                    border,
                    background: "rgba(255,255,255,0.06)",
                    color: text,
                    cursor: selectedList ? "pointer" : "not-allowed",
                    opacity: selectedList ? 1 : 0.5,
                  }}
                >
                  Open all on Walmart
                </button>
              </div>
            </div>

            <div style={{ marginTop: 18 }}>
              <h3 style={{ margin: 0, marginBottom: 10 }}>Add items</h3>

              <input
                value={itemText}
                onChange={(e) => setItemText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") addItem();
                }}
                placeholder="Item (e.g., glue sticks)"
                disabled={!selectedList}
                style={{
                  width: "100%",
                  padding: 12,
                  borderRadius: 12,
                  border,
                  background: inputBg,
                  color: text,
                  outline: "none",
                  opacity: selectedList ? 1 : 0.5,
                }}
              />

              <div style={{ color: sub, fontSize: 13, marginTop: 10 }}>
                {selectedList
                  ? "Add items to this teacher list. (Press Enter to add.)"
                  : "Select a kid and add/select a teacher list to add items."}
              </div>

              {selectedList && (
                <div style={{ color: sub, fontSize: 13, marginTop: 10 }}>
                  Hotkeys: <span style={{ border, padding: "2px 8px", borderRadius: 10 }}>Enter</span> adds an item.
                  <span style={{ marginLeft: 12 }}>
                    Remaining: <strong style={{ color: text }}>{remainingCount}</strong>
                  </span>
                </div>
              )}
            </div>

            {/* Items list */}
            {selectedList && (
              <div style={{ marginTop: 16 }}>
                {selectedList.items.length === 0 ? (
                  <div style={{ color: sub, marginTop: 10 }}>No items yet.</div>
                ) : (
                  selectedList.items.map((it) => (
                    <div
                      key={it.id}
                      style={{
                        display: "flex",
                        gap: 10,
                        alignItems: "center",
                        padding: 12,
                        borderRadius: 14,
                        border,
                        background: "rgba(0,0,0,0.18)",
                        marginBottom: 10,
                      }}
                    >
                      <input type="checkbox" checked={it.checked} onChange={() => toggleItem(it.id)} />
                      <div style={{ flex: 1 }}>
                        <div
                          style={{
                            fontWeight: 800,
                            textDecoration: it.checked ? "line-through" : "none",
                            opacity: it.checked ? 0.6 : 1,
                          }}
                        >
                          {it.name}
                        </div>
                      </div>

                      <a
                        href={targetSearchUrl(it.name)}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          padding: "8px 10px",
                          borderRadius: 12,
                          border,
                          color: text,
                          textDecoration: "none",
                          background: "rgba(255,255,255,0.05)",
                        }}
                      >
                        Target
                      </a>

                      <a
                        href={walmartSearchUrl(it.name)}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          padding: "8px 10px",
                          borderRadius: 12,
                          border,
                          color: text,
                          textDecoration: "none",
                          background: "rgba(255,255,255,0.05)",
                        }}
                      >
                        Walmart
                      </a>

                      <button
                        onClick={() => removeItem(it.id)}
                        style={{
                          padding: "8px 10px",
                          borderRadius: 12,
                          border,
                          background: "rgba(255,255,255,0.05)",
                          color: text,
                          cursor: "pointer",
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
