import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../Styles/BookingHistory.css";
import PnrPopup from "../Components/PnrPopup";
const BookingHistory = () => {

    const [pnr, setPnr] = useState("");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [results, setResults] = useState([]);
    const [searched, setSearched] = useState(false);

    const navigate = useNavigate();

    const handleReset = () => {
        setPnr("");
        setFromDate("");
        setToDate("");
        setResults([]);
        setSearched(false);
    };

    const handleClose = () => {
        navigate("/search");
    };

    const searchBooking = async () => {

        if (!fromDate || !toDate) {
            alert("From Date and To Date are required");
            return;
        }

        try {
            const response = await axios.get(
                `https://localhost:7221/api/Bookings/search?fromDate=${fromDate}&toDate=${toDate}&pnr=${pnr}`
            );

            const uniqueResults = response.data.filter(
                (value, index, self) =>
                    index === self.findIndex((t) => t.pnr === value.pnr)
            );

            setResults(uniqueResults);
            setSearched(true);

        } catch (error) {
            console.error(error);
        }
    };

    return (

        <div className="history-container">
            <div className="history-title-bar">
                <h2>Booking History</h2>
            </div>
            <div className="history-card">

                <div className="search-section">

                    <div className="input-group">
                        <label>PNR (Optional)</label>
                        <input
                            type="text"
                            placeholder="Enter PNR"
                            value={pnr}
                            onChange={(e) => setPnr(e.target.value)}
                            className="history-input"
                        />
                    </div>

                    <div className="input-group">
                        <label>From Date <span className="required">*</span></label>
                        <input
                            type="date"
                            value={fromDate}
                            onChange={(e) => setFromDate(e.target.value)}
                            className="history-input"
                        />
                    </div>

                    <div className="input-group">
                        <label>To Date <span className="required">*</span></label>
                        <input
                            type="date"
                            value={toDate}
                            onChange={(e) => setToDate(e.target.value)}
                            className="history-input"
                        />
                    </div>

                </div>

                <div className="button-row">
                    <button onClick={searchBooking} className="search-btn">
                        Search
                    </button>

                    <button onClick={handleReset} className="reset-btn">
                        Reset
                    </button>
                    <button onClick={handleClose} className="reset-btn">
                        Close
                    </button>


                </div>
                {searched && results.length === 0 && (
                    <div className="no-data">
                        No bookings found.
                    </div>
                )}
            </div>

            {searched && results.length > 0 && (
                <div className="table-wrapper">
                    <table className="history-table">
                        <thead>
                            <tr>
                                <th>Booking ID</th>
                                <th>PNR</th>
                                <th>Name</th>
                                <th>Flight</th>
                                <th>Sector</th>
                                <th>Departure</th>
                                <th>Arrival</th>
                                <th>Payment Mode</th>
                                <th>Total</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {results.map((item, index) => (
                                <tr key={index}>
                                    <td>{item.bookingId}</td>
                                    <td>
                                        <PnrPopup pnr={item.pnr} />
                                    </td>
                                    <td>
                                        {item.passengerTitle}{" "}
                                        {item.passengerFirstName}{" "}
                                        {item.passengerLastName}
                                    </td>
                                    <td>{item.flightNumber}</td>
                                    <td>{item.sector}</td>
                                    <td>{item.departureTime}</td>
                                    <td>{item.arrivalTime}</td>
                                    <td>{item.paymentMode}</td>
                                    <td>₹ {item.totalAmount}</td>
                                    <td>
                                        <span
                                            className={
                                                item.status === "Cancelled"
                                                    ? "status-cancelled"
                                                    : "status-confirmed"
                                            }
                                        >
                                            {item.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default BookingHistory;