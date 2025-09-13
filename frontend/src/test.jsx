import { useState, useEffect } from "react";

function Test() {
  const [token, setToken] = useState(null);
  const [notes, setNotes] = useState([]);
  const [text, setText] = useState("");
  const [plan, setPlan] = useState("Free");
  const [role, setRole] = useState(""); 
  const [tenant, setTenant] = useState("");

  const API = "https://company-role.vercel.app"; 

  const login = async (email, password) => {
    try {
      const res = await fetch(`${API}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (data.token) {
        setToken(data.token);
        setPlan(data.plan); 
        setRole(data.role);
        setTenant(data.tenantId);
      } else {
        alert(data.error);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadNotes = async () => {
    if (!tenant) return;
    try {
      const res = await fetch(`${API}/notes`, {
        headers: { Authorization: "Bearer " + token },
      });
      const data = await res.json();
      setNotes(data);
      if (data.length >= 3 && plan === "Free") setPlan("Free");
    } catch (err) {
      console.error(err);
    }
  };

  const addNote = async () => {
    if (plan === "Free" && role === "Member" && notes.length >= 3) {
      alert("Free plan limit reached. Ask Admin to upgrade.");
      return;
    }
    try {
      await fetch(`${API}/notes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify({ content: text }),
      });
      setText("");
      loadNotes();
    } catch (err) {
      console.error(err);
    }
  };

  const deleteNote = async (id) => {
    try {
      await fetch(`${API}/notes/${id}`, {
        method: "DELETE",
        headers: { Authorization: "Bearer " + token },
      });
      loadNotes();
    } catch (err) {
      console.error(err);
    }
  };

  const upgrade = async () => {
    if (role !== "Admin") {
      alert("Only Admin can upgrade");
      return;
    }
    try {
      await fetch(`${API}/tenants/${tenant}/upgrade`, {
        method: "POST",
        headers: { Authorization: "Bearer " + token },
      });
      setPlan("Pro");
      loadNotes();
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (token && tenant) loadNotes();
  }, [token, tenant]);

  if (!token) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-4">
        <div className="bg-white shadow-md rounded-lg p-6 w-full max-w-sm">
          <h2 className="text-2xl font-bold mb-4 text-center">Login</h2>
          <div className="flex flex-col gap-3">
            <button
              onClick={() => login("admin@acme.test", "password")}
              className="!bg-blue-500 hover:bg-blue-600 text-white py-2 rounded shadow"
            >
              Login as Acme Admin
            </button>
            <button
              onClick={() => login("user@acme.test", "password")}
              className="!bg-green-500 hover:bg-green-600 text-white py-2 rounded shadow"
            >
              Login as Acme User
            </button>
            <button
              onClick={() => login("admin@globex.test", "password")}
              className="!bg-purple-500 hover:bg-purple-600 text-white py-2 rounded shadow"
            >
              Login as Globex Admin
            </button>
            <button
              onClick={() => login("user@globex.test", "password")}
              className="!bg-yellow-500 hover:bg-yellow-600 text-white py-2 rounded shadow"
            >
              Login as Globex User
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6 flex flex-col items-center">
      <div className="bg-white shadow-md rounded-lg w-full max-w-2xl p-6">
        <h2 className="text-2xl font-bold mb-4 text-center">
          Notes ({tenant} - {role} - {plan})
        </h2>

        <div className="flex gap-2 mb-4">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="New note"
            className="flex-1 border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <button
            onClick={addNote}
            className={`px-4 py-2 rounded-lg text-white ${
              plan === "Free" && role === "Member" && notes.length >= 3
                ? "!bg-gray-400 cursor-not-allowed"
                : "!bg-blue-500 hover:bg-blue-600"
            }`}
            disabled={plan === "Free" && role === "Member" && notes.length >= 3}
          >
            Add
          </button>
        </div>

        <ul className="space-y-2 mb-4">
          {notes.map((n) => (
            <li
              key={n._id}
              className="flex justify-between items-center bg-gray-50 p-3 rounded shadow-sm"
            >
              <span>{n.content}</span>
              <button
                onClick={() => deleteNote(n._id)}
                className="!text-red-500 hover:text-red-700 font-semibold"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>

        {plan === "Free" && role === "Admin" && (
          <button
            onClick={upgrade}
            className="w-full !bg-green-500 hover:bg-green-600 text-white py-2 rounded shadow"
          >
            Upgrade to Pro
          </button>
        )}
      </div>
    </div>
  );
}

export default Test;
