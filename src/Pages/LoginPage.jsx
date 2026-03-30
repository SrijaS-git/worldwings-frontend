import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../Styles/LoginPage.css";
import { FaEye, FaEyeSlash } from "react-icons/fa";

function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    try {
      const response = await axios.post("https://localhost:7221/api/admin/login", {
        Username: username,
        Password: password
      });

      // If successful, go to search page
      if (response.status === 200) {
        navigate("/search");
      }
    } catch (err) {
      setError("Invalid username or password");
      console.error(err);
    }
  };
  return (
    <div className="login-container">
      {/* LEFT PANEL */}
      <div className="login-left">
        <h1>You don't have an account?</h1>
        <p>
          Create your account right now to access flight booking services
        </p>

        <button
          className="register-btn"
          onClick={() => navigate("/agent-registration")}
        >
          ✈ New Agent Registration
        </button>


      </div>

      {/* RIGHT PANEL */}
      <div className="login-right">
        {/* Logo at top-right corner */}
       
        <div className="login-card">
           <img
          src="/logos/image.png"
          alt="WorldWings Logo"
          className="card-logo"
        

        />
          <h2>Admin Login</h2>

          <label>Username</label>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter username"
          />

          <label>Password</label>
          <div style={{ position: "relative", marginBottom: "10px" }}>
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                width: "100%",
                padding: "10px 40px 10px 10px"
              }}
            />

            <span
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: "absolute",
                right: "10px",
                top: "50%",
                transform: "translateY(-50%)",
                cursor: "pointer",
                color: "#666"
              }}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </span>
          </div>


          <button className="login-btn" onClick={handleLogin}>
            Login
          </button>

          {error && <p className="error">{error}</p>}

          <div className="login-footer">
            <span onClick={() => navigate("/forgot")}>
              Forgot Password?
            </span>
          </div>
        </div>
      </div>
    </div>
  );

}

export default LoginPage;
