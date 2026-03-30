import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Navbar from "./Components/Navbar";
import LoginPage from "./Pages/LoginPage";
import ForgotPassword from "./Pages/forgotpassword";
import ResetPassword from "./Pages/resetpassword";
import SearchPage from "./Pages/SearchPage";
import ResultsPage from "./Pages/ResultsPage";
import AgentRegistration from "./Pages/AgentRegistration";
import ReviewBooking from "./Pages/ReviewBooking";
import Ticket from "./Pages/Ticket";
import BookingHistory from "./Pages/BookingHistory";
import Salesreport from "./Pages/Salesreport";
import CancelTicket from "./Components/CancelTicket";
import CancelReport from "./Pages/CancelReport";
import ViewTicket from "./Pages/ViewTicket";
import ReturnFlights from "./Pages/ReturnFlights";
// Layout wrapper for pages with Navbar
const WithNavbar = ({ children }) => (
  <>
    <Navbar />
    <div className="page-content">{children}</div>
  </>
);

function App() {
  return (
    <Router>
      <Routes>
        {/* 🔐 Admin Login */}
        <Route path="/" element={<LoginPage />} />
       
        {/* 🔁 Forgot / Reset Password */}
        <Route path="/forgot" element={<ForgotPassword />} />
        <Route path="/reset" element={<ResetPassword />} />

        {/* 🔹 Agent Registration with Navbar */}
        <Route
          path="/agent-registration"
          element={<AgentRegistration />}
        />

        {/* Pages with Navbar */}
        <Route
          path="/search"
          element={<WithNavbar><SearchPage /></WithNavbar>}
        />
        <Route path="/return-flights" element={<WithNavbar><ReturnFlights /></WithNavbar>} />
        <Route
          path="/sales-report"
          element={<WithNavbar><Salesreport /></WithNavbar>}
        />
         <Route
          path="/cancellation-report"
          element={<WithNavbar><CancelReport /></WithNavbar>}
        />
         <Route path="/cancel" element={<WithNavbar><CancelTicket /></WithNavbar>} />
       <Route
          path="/booking"
          element={<WithNavbar><BookingHistory /></WithNavbar>}
        />
        <Route
          path="/results"
          element={<WithNavbar><ResultsPage /></WithNavbar>}
        />
        
        <Route
          path="/review-booking"
          element={<WithNavbar><ReviewBooking /></WithNavbar>}
        />
        <Route
          path="/ticket"
          element={<WithNavbar><Ticket /></WithNavbar>}
        />
       <Route path="/view-ticket" element={<WithNavbar><ViewTicket /></WithNavbar>} />
      </Routes>
    </Router>
  );
}

export default App;