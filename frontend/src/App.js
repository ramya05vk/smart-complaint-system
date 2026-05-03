import React, { useState, useEffect } from "react";
import axios from "axios";
import Dashboard from "./Dashboard";
import Login from "./Login";

function App() {
  const [hotel, setHotel] = useState("");
  const [room, setRoom] = useState("");
  const [desc, setDesc] = useState("");
  const [result, setResult] = useState(null);
  const [list, setList] = useState([]);
  const [roomError, setRoomError] = useState("");

  // 🔐 TOKEN STATE
  const [token, setToken] = useState(localStorage.getItem("token"));

  // 🔄 Auto-load token
  useEffect(() => {
    const t = localStorage.getItem("token");
    if (t) setToken(t);
  }, []);

  // 🔄 Load complaints (protected)
  const load = async () => {
    try {
      const res = await axios.get("http://localhost:5000/complaints", {
        headers: {
          Authorization: token,
        },
      });
      setList(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (token) load();
  }, [token]);

  // 🚀 Submit complaint
  const submit = async () => {
    if (!room || room.length < 1 || room.length > 3) {
      setRoomError("Enter valid room number (1–3 digits)");
      return;
    }

    try {
      const res = await axios.post(
        "http://localhost:5000/complaint",
        {
          hotel,
          room,
          description: desc,
        },
        {
          headers: {
            Authorization: token,
          },
        }
      );

      setResult(res.data);
      load();

      setHotel("");
      setRoom("");
      setDesc("");
      setRoomError("");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.error || "Request failed");
    }
  };

  // 🔐 Show login if not authenticated
  if (!token) {
    return <Login setToken={setToken} />;
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">

      {/* 🔐 Logout */}
      <button
        className="mb-4 bg-red-500 text-white px-3 py-1 rounded"
        onClick={() => {
          localStorage.removeItem("token");
          setToken(null);
        }}
      >
        Logout
      </button>

      <h1 className="text-3xl font-bold mb-6">
        Smart Complaint System
      </h1>

      {/* FORM */}
      <div className="bg-white p-6 rounded shadow-md max-w-md">

        <input
          className="border p-2 w-full mb-3"
          placeholder="Hotel Name"
          value={hotel}
          onChange={(e) => setHotel(e.target.value)}
        />

        <input
          className="border p-2 w-full mb-2"
          placeholder="Room Number (1–3 digits)"
          value={room}
          onChange={(e) => {
            const value = e.target.value.trim();
            if (/^\d{0,3}$/.test(value)) {
              setRoom(value);
            }
          }}
        />

        {roomError && (
          <p className="text-red-500 text-sm mb-2">
            {roomError}
          </p>
        )}

        <textarea
          className="border p-2 w-full mb-3"
          placeholder="Describe complaint"
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
        />

        <button
          className="bg-blue-600 text-white px-4 py-2 rounded w-full"
          onClick={submit}
        >
          Submit Complaint
        </button>
      </div>

      {/* RESULT */}
      {result && (
        <div className="mt-6 bg-green-100 p-4 rounded max-w-md">
          <p><b>Category:</b> {result.category}</p>
          <p><b>Priority:</b> {result.priority}</p>
          <p><b>Sentiment:</b> {result.sentiment}</p>
        </div>
      )}

      {/* LIST */}
      <div className="mt-6 bg-white p-4 rounded shadow max-w-md">
        <h3 className="font-semibold mb-2">All Complaints</h3>
        <ul>
          {list.map((c, i) => (
            <li key={i} className="border-b py-1">
              {c.hotel} | Room {c.room} | {c.category} | {c.priority}
            </li>
          ))}
        </ul>
      </div>

      {/* DASHBOARD */}
      <Dashboard />

    </div>
  );
}

export default App;