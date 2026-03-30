// Components/WithNavbar.js
import React from "react";
import Navbar from "./Navbar";

const WithNavbar = ({ children }) => {
  const pageContentStyle = {
    marginTop: "70px",      // space below navbar
    padding: "20px",        // optional spacing
    backgroundColor: "#f9fbfc", // optional background
    minHeight: "calc(100vh - 70px)" // full height minus navbar
  };

  return (
    <>
      <Navbar />
      <div style={pageContentStyle}>{children}</div>
    </>
  );
};

export default WithNavbar;