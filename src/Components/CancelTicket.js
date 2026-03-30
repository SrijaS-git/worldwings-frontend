import React, { useState } from "react";
import "../Styles/CancelTicket.css";
import { useLocation } from "react-router-dom";
import { useEffect } from "react";
function CancelTicket() {

    const [pnr, setPnr] = useState("");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(false);
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const urlPnr = queryParams.get("pnr");
    const [showPopup, setShowPopup] = useState(false);
    const [popupMsg, setPopupMsg] = useState("");

    // CONFIRM CANCEL POPUP
    const [confirmPopup, setConfirmPopup] = useState(false);
    const [selectedBooking, setSelectedBooking] = useState(null);

    const API = "https://localhost:7221/api/bookings";


    // REMOVE DUPLICATES
    const removeDuplicates = (data) => {

        const unique = {};

        data.forEach((item) => {
            unique[item.bookingId] = item;
        });

        return Object.values(unique);
    };
const autoSearch = async (pnrValue) => {

    try {

        setLoading(true);

        const res = await fetch(`${API}/search?pnr=${pnrValue}`);

        const data = await res.json();

        const uniqueData = removeDuplicates(data);

        setBookings(uniqueData);

    } catch (err) {

        console.log(err);

        setPopupMsg("Error fetching booking");
        setShowPopup(true);

    } finally {

        setLoading(false);

    }

};

    // SEARCH BOOKING
    const searchBooking = async () => {

        if (!pnr && (!fromDate || !toDate)) {
            setPopupMsg("Enter PNR OR Select From Date and To Date");
            setShowPopup(true);
            return;
        }

        try {

            setLoading(true);

            let url = `${API}/search?`;

            if (pnr) {
                url += `pnr=${pnr}`;
            }

            if (fromDate && toDate) {
                url += `&fromDate=${fromDate}&toDate=${toDate}`;
            }

            const res = await fetch(url);
            const data = await res.json();

            const uniqueData = removeDuplicates(data);

            setBookings(uniqueData);

        } catch (err) {

            console.log(err);

            setPopupMsg("Error fetching booking");
            setShowPopup(true);

        } finally {
            setLoading(false);
        }

    };

useEffect(() => {

    if (urlPnr) {

        setPnr(urlPnr);

        autoSearch(urlPnr);

    }

}, [urlPnr]);


    // RESET FORM
    const resetForm = () => {

        setPnr("");
        setFromDate("");
        setToDate("");
        setBookings([]);

    };


    // CANCEL TICKET API
    const cancelTicket = async (bookingId, pnr) => {

        try {

            setLoading(true);

            const res = await fetch(
                `${API}/cancel?bookingId=${bookingId}&pnr=${pnr}`,
                {
                    method: "PUT"
                }
            );

            const msg = await res.text();

            setPopupMsg(msg);
            setShowPopup(true);

            await searchBooking();

        } catch (err) {

            console.log(err);

            setPopupMsg("Cancel error");
            setShowPopup(true);

        } finally {
            setLoading(false);
        }

    };


    return (

        <div className="cancel-container">

            <div className="cancel-header">
                <h2>Cancel Ticket</h2>
            </div>

            {/* SEARCH */}

            <div className="search-box">

                <input
                    type="text"
                    placeholder="Enter PNR"
                    value={pnr}
                    onChange={(e) => setPnr(e.target.value)}
                />

                <input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                />

                <input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                />

                <button onClick={searchBooking}>
                    Search
                </button>

                <button className="reset-btn" onClick={resetForm}>
                    Reset
                </button>

            </div>


            {/* LOADER */}

            {loading && <div className="loader">Loading...</div>}


            {/* TABLE */}

            <div className="table-container">

                {bookings.length > 0 && (

                    <table>

                        <thead>

                            <tr>
                                <th>BookingId</th>
                                <th>PNR</th>
                                <th>Passenger</th>
                                <th>Airline</th>
                            <th>Sector</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>

                        </thead>

                        <tbody>

                            {bookings.map((b, i) => (

                                <tr key={i}>

                                    <td>{b.bookingId}</td>
                                    <td>{b.pnr}</td>
                                    <td>{b.passengerFirstName} {b.passengerLastName}</td>
                                    <td>{b.airline}</td>
                                    <td>{b.sector}</td>

                                    <td className={b.status === "Cancelled" ? "cancelled" : "confirmed"}>
                                        {b.status}
                                    </td>

                                    <td>

                                        {b.status === "Cancelled"
                                            ?
                                            "Cancelled"
                                            :
                                            <button
                                                className="cancel-btn"
                                                onClick={() => {
                                                    setSelectedBooking(b);
                                                    setConfirmPopup(true);
                                                }}
                                            >
                                                Cancel
                                            </button>
                                        }

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                )}

            </div>


            {/* NORMAL POPUP */}

            {showPopup && (

                <div className="popup-overlay">

                    <div className="popup-box">

                        <p>{popupMsg}</p>

                        <button
                            onClick={() => setShowPopup(false)}
                        >
                            OK
                        </button>

                    </div>

                </div>

            )}


            {/* CONFIRM CANCEL POPUP */}

            {confirmPopup && (

                <div className="popup-overlay">

                    <div className="popup-box">

                        <p>Are you sure you want to cancel the ticket?</p>

                        <div className="popup-actions">

                            <button
                                className="yes-btn"
                                onClick={() => {
                                    cancelTicket(selectedBooking.bookingId, selectedBooking.pnr);
                                    setConfirmPopup(false);
                                }}
                            >
                                Yes Cancel
                            </button>

                            <button
                                className="no-btn"
                                onClick={() => setConfirmPopup(false)}
                            >
                                No
                            </button>

                        </div>

                    </div>

                </div>

            )}

        </div>

    );

}

export default CancelTicket;