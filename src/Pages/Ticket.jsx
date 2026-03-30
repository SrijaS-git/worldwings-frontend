import React, { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "../Styles/Ticket.css";
import axios from "axios";
import html2pdf from "html2pdf.js";
const Ticket = () => {
  const location = useLocation();

  const paymentMode = location.state?.paymentMode;
  const airlineLogos = {
    "SpiceJet": "/logos/spicejet.png",
    "Jazera Airways": "/logos/jazeera.png",
    "Thai AirAsia": "/logos/Thaiairasia.png",
    "AirAsia": "/logos/Thaiairasia.png"

  };
  const navigate = useNavigate();
  const {
    flight,
    departureFlight,
    returnFlight,
    traveller,
    selectedBaggage,
    selectedMeals,
    addonAmount,
    mealAddonAmount,
    totalAmount
  } = location.state || {};
  const isRoundTrip = departureFlight && returnFlight;
  const handleDownload = () => {
    const element = document.querySelector(".ticket-fullpage");

    const opt = {
      margin: [10, 0, 10, 0],   // top, left, bottom, right
      filename: "Flight_Ticket.pdf",
      image: { type: "jpeg", quality: 1 },
      html2canvas: {
        scale: 2,
        scrollX: 0,
        scrollY: 0,
        useCORS: true
      },
      jsPDF: {
        unit: "mm",
        format: "a4",
        orientation: "portrait"
      },
      pagebreak: {
        mode: ["legacy"]
      }
    };

    html2pdf().set(opt).from(element).save();
  };
  const [bookingId] = useState("BK" + Math.floor(Math.random() * 1000000));
  const [pnr] = useState(Math.random().toString(36).substring(2, 8).toUpperCase());
  const [ticketNumber] = useState(
    Math.floor(1000000000000 + Math.random() * 9000000000000).toString()
  );
  const activeFlight = isRoundTrip ? departureFlight : flight;

  const firstSeg = activeFlight?.itinerary?.[0];
  const lastSeg = activeFlight?.itinerary?.[activeFlight.itinerary.length - 1];
  const renderFlightDetails = (flightData) => {

    const firstSeg = flightData.itinerary[0];
    const lastSeg = flightData.itinerary[flightData.itinerary.length - 1];
    return (
      <div className="ticket-main-row">

        <div className="ticket-col">
          <div className="ticket-time">
            {new Date(firstSeg.departure).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </div>

          <div className="ticket-code">
            {firstSeg.from?.code}
          </div>

          <div className="ticket-airport">
            {firstSeg.from?.name}
          </div>

          <div className="ticket-terminal">
            Terminal: {firstSeg.terminal?.origin || "N/A"}
          </div>
        </div>


        <div className="ticket-center">
          <div className="ticket-duration">
            {calculateDuration(firstSeg.departure, lastSeg.arrival)}
          </div>

          <div className="ticket-line">
            <div></div>
            <span>✈</span>
            <div></div>
          </div>
        </div>


        <div className="ticket-col">

          <div className="ticket-time">
            {new Date(lastSeg.arrival).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </div>

          <div className="ticket-code">
            {lastSeg.to?.code}
          </div>

          <div className="ticket-airport">
            {lastSeg.to?.name}
          </div>

          <div className="ticket-terminal">
            Terminal: {lastSeg.terminal?.destination || "N/A"}
          </div>

        </div>

      </div>
    );
  };
  // calculate duration
  const calculateDuration = (departure, arrival) => {
    const dep = new Date(departure).getTime();
    const arr = new Date(arrival).getTime();

    if (!dep || !arr) return "N/A";

    const diff = arr - dep;
    const totalMinutes = Math.floor(diff / (1000 * 60));

    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    return `${hours}h ${minutes}m`;
  };
  const sector = isRoundTrip
    ? `${departureFlight.from}-${departureFlight.to},${returnFlight.from}-${returnFlight.to}`
    : `${flight.from}-${flight.to}`;
  const departureTimes = isRoundTrip
    ? `${departureFlight.itinerary[0]?.departure},${returnFlight.itinerary[0]?.departure}`
    : `${flight.itinerary[0]?.departure}`;

  const arrivalTimes = isRoundTrip
    ? `${departureFlight.itinerary[departureFlight.itinerary.length - 1]?.arrival},${returnFlight.itinerary[returnFlight.itinerary.length - 1]?.arrival}`
    : `${flight.itinerary[flight.itinerary.length - 1]?.arrival}`;
  const duration = calculateDuration(firstSeg?.departure, lastSeg?.arrival);
  const bookingSaved = useRef(false);


  useEffect(() => {
    if (!traveller) return;

    // prevent duplicate API call
    if (bookingSaved.current) return;
    bookingSaved.current = true;

    const saveAllBookings = async () => {
      try {
        if (departureFlight && returnFlight) {

          await axios.post("https://localhost:7221/api/Bookings", {
            bookingId,
            pnr,
            ticketNumber,
            passengerTitle: traveller.title,
            passengerFirstName: traveller.firstName,
            passengerLastName: traveller.lastName,
            passengerDOB: traveller.dob,
            passengerPhone: traveller.phone,
            passengerEmail: traveller.email,

            airline: departureFlight.airline,

            flightNumber: `${departureFlight.flightNumber},${returnFlight.flightNumber}`,

            sector: `${departureFlight.from}-${departureFlight.to},${returnFlight.from}-${returnFlight.to}`,

            departureTime: `${departureFlight.itinerary[0]?.departure},${returnFlight.itinerary[0]?.departure}`,

            arrivalTime: `${departureFlight.itinerary[departureFlight.itinerary.length - 1]?.arrival},${returnFlight.itinerary[returnFlight.itinerary.length - 1]?.arrival}`,

            baseFare: (departureFlight.price || 0) + (returnFlight.price || 0),

            baggageAddon: addonAmount || 0,
            mealAddon: mealAddonAmount || 0,

            duration: `${calculateDuration(
              departureFlight.itinerary[0]?.departure,
              departureFlight.itinerary[departureFlight.itinerary.length - 1]?.arrival
            )},${calculateDuration(
              returnFlight.itinerary[0]?.departure,
              returnFlight.itinerary[returnFlight.itinerary.length - 1]?.arrival
            )}`,

            originAirportName: `${departureFlight.itinerary[0]?.from?.name},${returnFlight.itinerary[0]?.from?.name}`,

            originAirportCode: `${departureFlight.itinerary[0]?.from?.code},${returnFlight.itinerary[0]?.from?.code}`,

            destinationAirportName: `${departureFlight.itinerary[departureFlight.itinerary.length - 1]?.to?.name},${returnFlight.itinerary[returnFlight.itinerary.length - 1]?.to?.name}`,

            destinationAirportCode: `${departureFlight.itinerary[departureFlight.itinerary.length - 1]?.to?.code},${returnFlight.itinerary[returnFlight.itinerary.length - 1]?.to?.code}`,

            terminalOrigin: `${departureFlight.itinerary[0]?.terminal?.origin},${returnFlight.itinerary[0]?.terminal?.origin}`,

            terminalDestination: `${departureFlight.itinerary[departureFlight.itinerary.length - 1]?.terminal?.destination},${returnFlight.itinerary[returnFlight.itinerary.length - 1]?.terminal?.destination}`,

            baggage: selectedBaggage || "Included",
            meals: "Not Selected",

            paymentMode: paymentMode || "Topup",
            totalAmount: totalAmount || 0,

            status: "Confirmed"
          });

        }

        if (flight && !departureFlight && !returnFlight) {
          await axios.post("https://localhost:7221/api/Bookings", {
            bookingId,
            pnr,
            ticketNumber,
            passengerTitle: traveller.title || "",
            passengerFirstName: traveller.firstName || "",
            passengerLastName: traveller.lastName || "",
            passengerDOB: traveller.dob || null,
            passengerPhone: traveller.phone || "",
            passengerEmail: traveller.email || "",
            flightNumber: flight.flightNumber,
            airline: flight.airline,
            sector: `${flight.from}-${flight.to}`,
            departureTime: flight.itinerary[0]?.departure,
            arrivalTime: flight.itinerary[flight.itinerary.length - 1]?.arrival,
            baseFare: flight.price || 0,
            baggageAddon: addonAmount || 0,
            mealAddon: mealAddonAmount || 0,
            duration: calculateDuration(
              flight.itinerary[0]?.departure,
              flight.itinerary[flight.itinerary.length - 1]?.arrival
            ),
            originAirportName: flight.itinerary[0]?.from?.name || "",
            originAirportCode: flight.itinerary[0]?.from?.code || "",
            destinationAirportName: flight.itinerary[flight.itinerary.length - 1]?.to?.name || "",
            destinationAirportCode: flight.itinerary[flight.itinerary.length - 1]?.to?.code || "",
            terminalOrigin: flight.itinerary[0]?.terminal?.origin || "",
            terminalDestination: flight.itinerary[flight.itinerary.length - 1]?.terminal?.destination || "",
            baggage: selectedBaggage || "Included",
            meals: "Not Selected",
            paymentMode: paymentMode || "Topup",
            totalAmount: totalAmount || 0,
            status: "Confirmed",
          });
        }

        console.log("All flights saved successfully!");

      } catch (error) {
        console.error("Booking API Error:", error);
        console.log("Response:", error.response?.data);
      }
    };

    saveAllBookings();

  }, [traveller, departureFlight, returnFlight, flight]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  if (!flight && !departureFlight && !returnFlight) {
    return (
      <div className="ticket-error">
        <h2>No Ticket Data Found</h2>
        <button onClick={() => navigate("/")}>Go Home</button>
      </div>
    );
  }
  const baseFare = isRoundTrip
    ? (departureFlight?.price || 0) + (returnFlight?.price || 0)
    : (flight?.price || 0);
  return (
    <>
      {/* SUCCESS MESSAGE (OUTSIDE A4 PAGE) */}
      <div className="success-bar no-print">
        <div className="success-left">
          🎉 Ticket Issued Successfully
        </div>
      </div>
      <div className="ticket-page-wrapper">
        <div id="ticket-print" className="ticket-fullpage">

          {/* HEADER SECTION */}
          <div className="ticket-header">

            <div className="ticket-title">
              TICKET
            </div>

            <div className="ticket-header-row">
              <div className="ticket-header-left">
                <div><strong>Booking ID:</strong> {bookingId}</div>
                <div><strong>PNR:</strong> {pnr}</div>

              </div>

              <div className="ticket-header-right">
                <div><strong>Date:</strong> {new Date().toLocaleDateString()}</div>
              </div>
            </div>

          </div>
       
          {/* FLIGHT SECTION */}

          {isRoundTrip ? (
            <>
              {/* DEPARTURE FLIGHT */}
              <div className="ticket-flight-card">

                <div className="ticket-airline-bar">
                  <img
                    src={airlineLogos[departureFlight.airline] || "/logos/default.png"}
                    alt=""
                    className="airline-logo"
                  />

                  <div className="ticket-airline-info">
                    <div className="ticket-airline-name">
                      {departureFlight.airline} (Departure)
                    </div>

                    <div className="ticket-flight-number">
                      Flight No: {departureFlight.flightNumber}
                    </div>
                  </div>
                </div>

                {renderFlightDetails(departureFlight)}

              </div>


              {/* RETURN FLIGHT */}
              <div className="ticket-flight-card">

                <div className="ticket-airline-bar">
                  <img
                    src={airlineLogos[returnFlight.airline] || "/logos/default.png"}
                    alt=""
                    className="airline-logo"
                  />

                  <div className="ticket-airline-info">
                    <div className="ticket-airline-name">
                      {returnFlight.airline} (Return)
                    </div>

                    <div className="ticket-flight-number">
                      Flight No: {returnFlight.flightNumber}
                    </div>
                  </div>
                </div>

                {renderFlightDetails(returnFlight)}

              </div>
            </>
          ) : (
            <div className="ticket-flight-card">

              <div className="ticket-airline-bar">
                <img
                  src={airlineLogos[flight.airline] || "/logos/default.png"}
                  alt=""
                  className="airline-logo"
                />

                <div className="ticket-airline-info">
                  <div className="ticket-airline-name">
                    {flight.airline}
                  </div>

                  <div className="ticket-flight-number">
                    Flight No: {flight.flightNumber}
                  </div>
                </div>
              </div>

              {renderFlightDetails(flight)}

            </div>
          )}
          {/* PASSENGER DETAILS TABLE */}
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
                  <td>{traveller.title} {traveller.firstName} {traveller.lastName}</td>
                  <td>{ticketNumber}</td>
                  <td>{selectedBaggage || "Included"}</td>
                  <td>
                    {selectedMeals && Object.values(selectedMeals).length > 0
                      ? Object.values(selectedMeals)
                        .filter(amount => !isNaN(amount))
                        .reduce((sum, amount) => sum + Number(amount), 0)
                      : 0}
                  </td>
                  <td className="confirmed">Confirmed</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* FARE DETAILS TABLE */}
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
                  <td>₹ {baseFare}</td>
                </tr>
                <tr>
                  <td>Baggage Addon</td>
                  <td>₹ {addonAmount}</td>
                </tr>
                <tr>
                  <td>Meal Addon</td>
                  <td>₹ {mealAddonAmount}</td>
                </tr>
                <tr>
                  <td><strong>Payment Mode</strong></td>
                  <td><strong> {paymentMode}</strong></td>
                </tr>
                <tr>
                  <td><strong>Total Paid</strong></td>
                  <td><strong>₹ {totalAmount}</strong></td>
                </tr>
              </tbody>
            </table>
          </div>
          {/* TERMS & CONDITIONS */}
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
          {/* FOOTER */}
          <div className="ticket-footer">
            <button onClick={() => window.print()}>🖨 Print Ticket</button>
            <button onClick={handleDownload}>
              ⬇ Download Ticket
            </button>

          </div>
        </div>

      </div>
    </>

  );
};

export default Ticket;