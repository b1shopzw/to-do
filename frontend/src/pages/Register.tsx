import { useState } from "react";
import API from "../api";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const navigate = useNavigate();

  const handleRegister = async () => {
    try {
      setLoading(true);
      setError("");
      setMessage("");

      await API.post<{ message: string }>("/register", {
        username,
        password,
      });

      setMessage("Registration successful! You can now login.");
      setTimeout(() => navigate("/"), 2000);
    } catch {
      setError("Failed to register. Username might already exist.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h1>Register</h1>

      {error && <p className="error-msg">{error}</p>}
      {message && <p className="success-msg">{message}</p>}

      <input
        type="text"
        placeholder="Username"
        onChange={(e) => setUsername(e.target.value)}
      />

      <input
        type="password"
        placeholder="Password"
        onChange={(e) => setPassword(e.target.value)}
      />

      <button onClick={handleRegister} className="btn-primary">
        {loading ? "Loading..." : "Register"}
      </button>

      <button onClick={() => navigate("/")} className="btn-secondary">
        Back to Login
      </button>
    </div>
  );
}
