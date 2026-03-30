import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
const pageStyle = {
  minHeight: "100vh",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  backgroundColor: "  #0b3c49"
};

const popupStyle = {
  backgroundColor: "#fff",
  padding: "25px",
  borderRadius: "10px",
  width: "360px",
  boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
  textAlign: "center"

};

const inputStyle = {
  width: "100%",
  padding: "12px",
  marginBottom: "12px",
  borderRadius: "6px",
  border: "1px solid #ccc",
  outline: "none"
};

const buttonStyle = {
  width: "100%",
  padding: "12px",
  backgroundColor: " #0b3c49",
  color: "#fff",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer",
  fontSize: "16px"
};
function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const sendOtp = async () => {
    try {
      const res = await axios.post("https://localhost:7221/api/admin/forgot-password", { email });
      setMessage(res.data.Message);
      setError("");
      setTimeout(() => navigate("/reset"), 1500);
    } catch (err) {
      console.log(err);
      setError(err.response?.data || "Error sending OTP");
      setMessage("");
    }
  };
  return (
    <>
      <div style={pageStyle}>
        {/* 🔹 Popup Box */}
        <div style={popupStyle}>
          <h2 style={{ color: "#161516", marginBottom: "10px" }}>
            Forgot Password
          </h2>

          <p style={{ fontSize: "14px", color: "#141212", marginBottom: "15px" }}>
            Enter your registered email to receive OTP
          </p>

          <input
            placeholder="Registered Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={inputStyle}
          />

          <button onClick={sendOtp} style={buttonStyle}>
            Send OTP
          </button>

          {message && <p style={{ color: "green", marginTop: "10px" }}>{message}</p>}
          {error && <p style={{ color: "red", marginTop: "10px" }}>{error}</p>}

          <p
            style={{ marginTop: "15px", cursor: "pointer", color: "#080708" }}
            onClick={() => navigate("/")}
          >
            ← Back to Login
          </p>
        </div>
      </div>
    </>
  );

}

export default ForgotPassword;
