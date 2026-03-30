import React, { useState } from "react";
import "../Styles/AgentRegistration.css";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const AgentRegistration = () => {
  const [form, setForm] = useState({
    agencyName: "",
    firstName: "",
    lastName: "",
    address: "",
    country: "",
    state: "",
    city: "",
    email: "",
    mobile: "",
    pan: "",
    gst: "",
  });

  const navigate = useNavigate();
  const [errors, setErrors] = useState({});
  const [emailVerified, setEmailVerified] = useState(false);
  const [mobileVerified, setMobileVerified] = useState(false);
  const [panFile, setPanFile] = useState(null);
  const [aadhaarFile, setAadhaarFile] = useState(null);
  const [gstFile, setGstFile] = useState(null);
  const [termsAccepted, setTermsAccepted] = useState(false);
const [showTermsModal, setShowTermsModal] = useState(false);
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    if (name === "email") setEmailVerified(false);
    if (name === "mobile") setMobileVerified(false);
  };

  const handleFileChange = (e, type) => {
    const file = e.target.files[0];

    if (type === "pan") setPanFile(file);
    if (type === "aadhaar") setAadhaarFile(file);
    if (type === "gst") setGstFile(file);

    setErrors((prev) => ({
      ...prev,
      [`${type}File`]: "",
    }));
  };

  const sendEmailOtp = () => {
    if (!form.email.trim()) {
      setErrors((prev) => ({ ...prev, email: "Email required" }));
      return;
    }
    alert("Email Verified Successfully");
    setEmailVerified(true);
  };

  const sendMobileOtp = () => {
    if (!form.mobile.trim()) {
      setErrors((prev) => ({ ...prev, mobile: "Mobile required" }));
      return;
    }
    alert("Mobile Verified Successfully");
    setMobileVerified(true);
  };

  const validateForm = () => {
    let newErrors = {};

    if (!form.agencyName.trim()) newErrors.agencyName = "Required";
    if (!form.firstName.trim()) newErrors.firstName = "Required";
    if (!form.lastName.trim()) newErrors.lastName = "Required";
    if (!form.address.trim()) newErrors.address = "Required";
    if (!form.email.trim()) newErrors.email = "Required";
    if (!form.mobile.trim()) newErrors.mobile = "Required";

    if (!emailVerified) newErrors.email = "Verify Email";
    if (!mobileVerified) newErrors.mobile = "Verify Mobile";

    if (!panFile) newErrors.panFile = "Upload PAN";
    if (!aadhaarFile) newErrors.aadhaarFile = "Upload Aadhaar";
    if (!gstFile) newErrors.gstFile = "Upload GST";

    if (!termsAccepted) {
      alert("Please accept Terms & Conditions");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0 && termsAccepted;
  };

  const handleReset = () => {
    window.location.reload();
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      const formData = new FormData();
      Object.keys(form).forEach((key) => formData.append(key, form[key]));
      formData.append("PanFile", panFile);
      formData.append("AadhaarFile", aadhaarFile);
      formData.append("GstFile", gstFile);

      await axios.post(
        "https://localhost:7221/api/agents/register",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      alert("Agent Registered Successfully");
      navigate("/");
    } catch (error) {
      console.log(error);
      alert("Error saving agent");
    }
  };

  return (
    <>
      <div className="modal-overlay">
        <div className="modal-box">

          <div className="modal-header">
            <h2>Agent Registration</h2>
          </div>

          {/* PERSONAL INFO */}
          <div className="section">
            <h3>Personal Info</h3>
            <div className="row-flex">

              <div>
                <input
                  name="agencyName"
                  placeholder="Agency Name"
                  value={form.agencyName}
                  onChange={handleChange}
                />
                {errors.agencyName && <p className="error">{errors.agencyName}</p>}
              </div>

              <div>
                <input
                  name="firstName"
                  placeholder="First Name"
                  value={form.firstName}
                  onChange={handleChange}
                />
                {errors.firstName && <p className="error">{errors.firstName}</p>}
              </div>

              <div>
                <input
                  name="lastName"
                  placeholder="Last Name"
                  value={form.lastName}
                  onChange={handleChange}
                />
                {errors.lastName && <p className="error">{errors.lastName}</p>}
              </div>

              <div>
                <input
                  name="address"
                  placeholder="Address"
                  value={form.address}
                  onChange={handleChange}
                />
                {errors.address && <p className="error">{errors.address}</p>}
              </div>

            </div>
          </div>

          {/* CONTACT INFO */}
          <div className="section">
            <h3>Contact Info</h3>
            <div className="row-flex">

              <div>
                <div className="verify-row">
                  <input
                    name="email"
                    placeholder="Email"
                    value={form.email}
                    onChange={handleChange}
                  />
                  {!emailVerified && (
                    <button type="button" onClick={sendEmailOtp}>
                      Verify
                    </button>
                  )}
                  {emailVerified && <span className="verified">Verified</span>}
                </div>
                {errors.email && <p className="error">{errors.email}</p>}
              </div>

              <div>
                <div className="verify-row">
                  <input
                    name="mobile"
                    placeholder="Mobile"
                    value={form.mobile}
                    onChange={handleChange}
                  />
                  {!mobileVerified && (
                    <button type="button" onClick={sendMobileOtp}>
                      Verify
                    </button>
                  )}
                  {mobileVerified && <span className="verified">Verified</span>}
                </div>
                {errors.mobile && <p className="error">{errors.mobile}</p>}
              </div>

            </div>
          </div>

          {/* FILE UPLOAD */}
          <div className="section">
            <h3>Document Uploads</h3>
            <div className="row-flex">

              <div>
                <label>PAN</label>
                <input type="file" onChange={(e) => handleFileChange(e, "pan")} />
                {errors.panFile && <p className="error">{errors.panFile}</p>}
              </div>

              <div>
                <label>Aadhaar</label>
                <input type="file" onChange={(e) => handleFileChange(e, "aadhaar")} />
                {errors.aadhaarFile && <p className="error">{errors.aadhaarFile}</p>}
              </div>

              <div>
                <label>GST</label>
                <input type="file" onChange={(e) => handleFileChange(e, "gst")} />
                {errors.gstFile && <p className="error">{errors.gstFile}</p>}
              </div>

            </div>
          </div>

          {/* TERMS */}
          {/* TERMS + BUTTONS SAME ROW */}
<div className="bottom-row">

  <div className="terms-wrapper">
    <input
      type="checkbox"
      checked={termsAccepted}
      onChange={(e) => setTermsAccepted(e.target.checked)}
    />

    <span>
      I agree to{" "}
      <span
        className="terms-link"
        onClick={() => setShowTermsModal(true)}
      >
        Terms & Conditions
      </span>
    </span>
  </div>

  <div className="actions">
    <button type="button" onClick={handleReset}>
      Reset
    </button>

    <button type="button" onClick={handleSubmit}>
      Submit
    </button>

    <button type="button" onClick={() => navigate("/")}>
      Close
    </button>
  </div>

</div>

{showTermsModal && (
  <div className="terms-modal-overlay">
    <div className="terms-modal-box">
      <h3>Terms & Conditions</h3>

      <p>
        • All documents must be valid and genuine. <br />
        • Email and mobile verification is mandatory. <br />
        • Submitted information must be accurate. <br />
        • Company reserves the right to reject registration.
      </p>

      <button onClick={() => setShowTermsModal(false)}>
        Close
      </button>
    </div>
  </div>
)}
        </div>
      </div>
      {/* TERMS POPUP */}

    </>
  );
};

export default AgentRegistration;