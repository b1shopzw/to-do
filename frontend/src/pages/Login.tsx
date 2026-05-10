import { useState } from "react";
import API from "../api";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      setLoading(true);

      const response = await API.post<{ token: string }>("/login", {
        username,
        password,
      });

      localStorage.setItem("token", response.data.token);

      navigate("/protected");
    } catch {
      setError("Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h1>Login</h1>

      {error && <p className="error-msg">{error}</p>}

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

      <button onClick={handleLogin} className="btn-primary">
        {loading ? "Loading..." : "Login"}
      </button>

      <button onClick={() => navigate("/register")} className="btn-secondary">
        Register new account
      </button>
    </div>
  );
}
