import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

/* ===== PAGE STYLES ===== */
const pageStyle = {
  minHeight: "100vh",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  backgroundColor: " #0b3c49"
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
  border: "1px solid #ccc"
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

/* ===== MODAL STYLES ===== */
const overlayStyle = {
  position: "fixed",
  top: 0,
  left: 0,
  width: "100%",
  height: "100%",
  backgroundColor: "rgba(0,0,0,0.6)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 999
};

const modalStyle = {
  backgroundColor: "#fff",
  padding: "25px",
  borderRadius: "10px",
  width: "320px",
  textAlign: "center",
  boxShadow: "0 10px 30px rgba(0,0,0,0.3)"
};

function ResetPassword() {
  const navigate = useNavigate();

  const [otp, setOtp] = useState("");
  const [isOtpVerified, setIsOtpVerified] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [navigateAfterOk, setNavigateAfterOk] = useState(false);

  /* ===== VERIFY OTP ===== */
  const verifyOtp = async () => {
    try {
      await axios.post("https://localhost:7221/api/admin/verify-otp", {
        OTP: otp
      });

      setModalMessage("OTP verified successfully ✅");
      setShowModal(true);
      setIsOtpVerified(true);
    } catch {
      setModalMessage("Invalid or expired OTP ❌");
      setShowModal(true);
    }
  };

  /* ===== RESET PASSWORD ===== */
  const resetPassword = async () => {
    if (newPassword !== confirmPassword) {
      setModalMessage("Passwords do not match ");
      setShowModal(true);
      return;
    }

    try {
      await axios.post("https://localhost:7221/api/admin/reset-password", {
        OTP: otp,
        NewPassword: newPassword
      });

      setModalMessage("Password updated successfully ");
      setNavigateAfterOk(true);
      setShowModal(true);
    } catch {
      setModalMessage("Error resetting password ❌");
      setShowModal(true);
    }
  };

  /* ===== MODAL OK HANDLER ===== */
  const handleOk = () => {
    setShowModal(false);
    if (navigateAfterOk) {
      navigate("/");
    }
  };

  return (
    <>
      <div style={pageStyle}>
        <div style={popupStyle}>
          <h2>
            {!isOtpVerified ? "OTP Verification" : "Reset Password"}
          </h2>


          {!isOtpVerified && (
            <>
              <input
                placeholder="Enter OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                style={inputStyle}
              />
              <button onClick={verifyOtp} style={buttonStyle}>
                Verify OTP
              </button>
            </>
          )}

          {isOtpVerified && (
            <>
              <input
                type="password"
                placeholder="New Password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                style={inputStyle}
              />

              <input
                type="password"
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                style={inputStyle}
              />

              <button onClick={resetPassword} style={buttonStyle}>
                Reset Password
              </button>
            </>
          )}
        </div>
      </div>

      {/* ===== MODAL POPUP ===== */}
      {showModal && (
        <div style={overlayStyle}>
          <div style={modalStyle}>
            <p style={{ marginBottom: "20px", fontSize: "15px" }}>
              {modalMessage}
            </p>
            <button onClick={handleOk} style={buttonStyle}>
              OK
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default ResetPassword;
