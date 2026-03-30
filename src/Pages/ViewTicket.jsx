import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import "../Styles/Ticket.css";
import html2pdf from "html2pdf.js";

const ViewTicket = () => {

    const location = useLocation();
    const navigate = useNavigate();
    const flight = location.state?.flight;
    const airlineLogos = {
        "SpiceJet": "/logos/spicejet.png",
        "Jazera Airways": "/logos/jazeera.png",
         "Thai AirAsia":"/logos/Thaiairasia.png",
    "AirAsia":"/logos/Thaiairasia.png"
  
    };
    const [booking, setBooking] = useState(null);
    const [loading, setLoading] = useState(true);

    const query = new URLSearchParams(location.search);
    const pnr = query.get("pnr");

    const handleDownload = () => {
        const element = document.querySelector(".ticket-fullpage");
        const opt = {
            margin: [10, 0, 10, 0],
            filename: "Flight_Ticket.pdf",
            image: { type: "jpeg", quality: 1 },
            html2canvas: { scale: 2, scrollX: 0, scrollY: 0 },
            jsPDF: { unit: "mm", format: "a4", orientation: "portrait" }
        };

        html2pdf().set(opt).from(element).save();
    };

    useEffect(() => {

        if (!pnr) {
            setLoading(false);
            return;
        }

        axios
            .get(`https://localhost:7221/api/Bookings/pnr/${pnr}`)
            .then((res) => {
                console.log("API RESPONSE:", res.data);
                setBooking(res.data);
                setLoading(false);
            })
            .catch((err) => {
                console.error("API ERROR:", err);
                setLoading(false);
            });

    }, [pnr]);

    if (loading) {
        return (
            <div className="ticket-error">
                <h2>Loading Ticket...</h2>
            </div>
        );
    }

    if (!booking) {
        return (
            <div className="ticket-error">
                <h2>No Ticket Data Found</h2>
                <button onClick={() => navigate("/")}>Go Home</button>
            </div>
        );
    }
    const departures = booking.departureTime?.split(",") || [];
    const arrivals = booking.arrivalTime?.split(",") || [];

    const origins = booking.originAirportCode?.split(",") || [];
    const destinations = booking.destinationAirportCode?.split(",") || [];

    const originNames = booking.originAirportName?.split(",") || [];
    const destinationNames = booking.destinationAirportName?.split(",") || [];

    const terminalsOrigin = booking.terminalOrigin?.split(",") || [];
    const terminalsDest = booking.terminalDestination?.split(",") || [];

    const durations = booking.duration?.split(",") || [];
    return (
        <>
            <div className="ticket-page-wrapper">

                <div className="ticket-fullpage">

                    {/* HEADER */}
                    <div className="ticket-header">

                        <div className="ticket-title">
                            TICKET
                        </div>

                        <div className="ticket-header-row">

                            <div className="ticket-header-left">
                                <div><strong>Booking ID:</strong> {booking.bookingId}</div>
                                <div><strong>PNR:</strong> {booking.pnr}</div>
                            </div>

                            <div className="ticket-header-right">
                                <div><strong>Date:</strong> {new Date().toLocaleDateString()}</div>
                            </div>

                        </div>

                    </div>

                    {/* FLIGHT SECTION */}

                    {departures.map((dep, i) => (

                        <div className="ticket-flight-card" key={i}>

                            <div className="ticket-airline-bar">

                                <img
                                    src={airlineLogos[booking.airline] || "/logos/default.png"}
                                    alt={booking.airline}
                                    className="airline-logo"
                                />

                                <div className="ticket-airline-info">

                                    <div className="ticket-airline-name">
                                        {booking.airline}
                                    </div>

                                    <div className="ticket-flight-number">
                                        Flight No: {booking.flightNumber?.split(",")[i]}
                                    </div>

                                </div>
                            </div>

                            <div className="ticket-main-row">

                                {/* Departure */}
                                <div className="ticket-col">

                                    <div className="ticket-time">
                                        {new Date(dep).toLocaleTimeString([], {
                                            hour: "2-digit",
                                            minute: "2-digit"
                                        })}
                                    </div>

                                    <div className="ticket-code">
                                        {origins[i]}
                                    </div>

                                    <div className="ticket-airport">
                                        {originNames[i]}
                                    </div>

                                    <div className="ticket-terminal">
                                        Terminal: {terminalsOrigin[i] || "N/A"}
                                    </div>

                                </div>

                                {/* Center */}

                                <div className="ticket-center">

                                    <div className="ticket-duration">
                                        {durations[i]}
                                    </div>

                                    <div className="ticket-line">
                                        <div></div>
                                        <span>✈</span>
                                        <div></div>
                                    </div>

                                </div>

                                {/* Arrival */}

                                <div className="ticket-col">

                                    <div className="ticket-time">
                                        {new Date(arrivals[i]).toLocaleTimeString([], {
                                            hour: "2-digit",
                                            minute: "2-digit"
                                        })}
                                    </div>

                                    <div className="ticket-code">
                                        {destinations[i]}
                                    </div>

                                    <div className="ticket-airport">
                                        {destinationNames[i]}
                                    </div>

                                    <div className="ticket-terminal">
                                        Terminal: {terminalsDest[i] || "N/A"}
                                    </div>

                                </div>

                            </div>

                        </div>

                    ))}

                    {/* PASSENGER */}

                    <div className="ticket-section">

                        <h3>Passenger Details</h3>

                        <table className="ticket-table">

                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Ticket No</th>
                                    <th>Baggage</th>
                                    <th>Meal</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                <tr>

                                    <td>
                                        {booking.passengerTitle} {booking.passengerFirstName} {booking.passengerLastName}
                                    </td>

                                    <td>{booking.ticketNumber}</td>

                                    <td>{booking.baggage}</td>

                                    <td>{booking.meals}</td>

                                    <td className="confirmed">{booking.status}</td>

                                </tr>
                            </tbody>

                        </table>

                    </div>

                    {/* FARE */}

                    <div className="ticket-section">

                        <h3>Fare Details</h3>

                        <table className="ticket-table">

                            <thead>
                                <tr>
                                    <th colSpan="2">Fare Breakup</th>
                                </tr>
                            </thead>

                            <tbody>

                                <tr>
                                    <td>Base Fare</td>
                                    <td>₹ {booking.baseFare}</td>
                                </tr>

                                <tr>
                                    <td>Baggage Addon</td>
                                    <td>₹ {booking.baggageAddon}</td>
                                </tr>

                                <tr>
                                    <td>Meal Addon</td>
                                    <td>₹ {booking.mealAddon}</td>
                                </tr>

                                <tr>
                                    <td>Payment Mode</td>
                                    <td>{booking.paymentMode}</td>
                                </tr>

                                <tr>
                                    <td><strong>Total Paid</strong></td>
                                    <td><strong>₹ {booking.totalAmount}</strong></td>
                                </tr>

                            </tbody>

                        </table>

                    </div>
                    {/* TERMS */}

                    <div className="ticket-terms">

                        <h3>Terms & Conditions</h3>

                        <ul>
                            <li>Please carry a valid government ID proof during travel.</li>
                            <li>Passengers must report at the airport at least 2 hours before departure.</li>
                            <li>Baggage allowance is subject to airline policy.</li>
                            <li>Ticket is non-transferable and valid only for the booked flight.</li>
                            <li>Refund and cancellation charges apply as per airline rules.</li>
                            <li>Boarding gate closes 25 minutes before departure.</li>
                        </ul>

                    </div>


                </div>
                {/* FOOTER */}

                <div className="ticket-footer">

                    <button onClick={() => window.print()}>
                        🖨 Print Ticket
                    </button>

                    <button onClick={handleDownload}>
                        ⬇ Download Ticket
                    </button>

                </div>

            </div>
        </>
    );
};

export default ViewTicket;