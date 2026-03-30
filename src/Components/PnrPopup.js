import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../Styles/PnrPopup.css";

function PnrPopup({ pnr }) {

  const [show, setShow] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="pnr-wrapper">

      <span
        className="pnr-link"
        onClick={() => setShow(!show)}
      >
        {pnr}
      </span>

      {show && (
        <div className="pnr-popup">

          <div className="popup-header">
            <span>PNR: {pnr}</span>

            <button
              className="close-btn"
              onClick={() => setShow(false)}
            >
              ✕
            </button>
          </div>

          <div className="popup-actions">
            <button
              className="view-btn"
              onClick={() => navigate(`/view-ticket?pnr=${pnr}`)}
            >
              View Ticket
            </button>

            <button
              className="cancel-btn"
              onClick={() => navigate(`/cancel?pnr=${pnr}`)}
            >
              Cancel Ticket
            </button>

          </div>

        </div>
        
      )}

    </div>
  );
}

export default PnrPopup;