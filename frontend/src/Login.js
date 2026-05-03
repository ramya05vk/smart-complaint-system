import React, { useState } from "react";
import axios from "axios";

export default function Login({ setToken }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignup, setIsSignup] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    setError("");
    try {
      const url = isSignup
        ? "http://localhost:5000/signup"
        : "http://localhost:5000/login";

      const res = await axios.post(url, { email, password });

      if (!isSignup) {
        const token = res.data.token;
        localStorage.setItem("token", token);   // 🔐 persist
        setToken(token);
      } else {
        alert("Signup successful. Now login.");
        setIsSignup(false);
      }
    } catch (err) {
      setError(err.response?.data?.error || "Error");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-6 rounded shadow w-80">
        <h2 className="text-xl font-bold mb-4">
          {isSignup ? "Signup" : "Login"}
        </h2>

        <input
          className="border p-2 w-full mb-3"
          placeholder="Email"
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          className="border p-2 w-full mb-3"
          type="password"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && <p className="text-red-500 text-sm mb-2">{error}</p>}

        <button
          className="bg-blue-600 text-white px-4 py-2 w-full rounded"
          onClick={submit}
        >
          {isSignup ? "Signup" : "Login"}
        </button>

        <p
          className="text-blue-600 mt-3 cursor-pointer text-sm"
          onClick={() => setIsSignup(!isSignup)}
        >
          {isSignup
            ? "Already have account? Login"
            : "New user? Signup"}
        </p>
      </div>
    </div>
  );
}