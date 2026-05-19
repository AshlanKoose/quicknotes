import { useEffect, useState } from "react";

export default function Dashboard({ token }) {
  const [notes, setNotes] = useState([]);
  const [selectedNote, setSelectedNote] = useState(null);

  // 🔁 Fetch notes
  async function fetchNotes() {
    const res = await fetch("http://3.19.243.215:5000/notes", {
      headers: {
        Authorization: token,
      },
    });

    const data = await res.json();
    setNotes(data);
  }

  // 📦 Load notes
  useEffect(() => {
    fetchNotes();
  }, []);

  // ➕ Create note
  async function createNote() {
    const res = await fetch("http://3.19.243.215:5000/notes", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: token,
      },
      body: JSON.stringify({
        title: "New Note",
        body: "",
      }),
    });

    if (res.ok) fetchNotes();
  }

  // ✏️ Update note
  async function updateNote(note) {
    await fetch(`http://3.19.243.215:5000/notes/${note.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: token,
      },
      body: JSON.stringify({
        title: note.title,
        body: note.body,
      }),
    });
  }

  // ⏱️ Auto-save
  useEffect(() => {
    if (!selectedNote) return;

    const timeout = setTimeout(() => {
      updateNote(selectedNote);
    }, 500);

    return () => clearTimeout(timeout);
  }, [selectedNote]);

  return (
    <div>
      <h2>Your Notes</h2>

      <button onClick={createNote}>New Note</button>

      {/* Notes list */}
      {notes.map((note) => (
        <div key={note.id} onClick={() => setSelectedNote(note)}>
          <h3>{note.title}</h3>
          <p>{note.body}</p>
        </div>
      ))}

      {/* Editor */}
      {selectedNote && (
        <div>
          <input
            value={selectedNote.title}
            onChange={(e) =>
              setSelectedNote({
                ...selectedNote,
                title: e.target.value,
              })
            }
          />

          <textarea
            value={selectedNote.body}
            onChange={(e) =>
              setSelectedNote({
                ...selectedNote,
                body: e.target.value,
              })
            }
          />
        </div>
      )}
    </div>
  );
}