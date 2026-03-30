import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import "../Styles/ReviewBooking.css";
import { useNavigate } from "react-router-dom";

const ReviewBooking = () => {
  const location = useLocation();
  const flight = location.state?.flight;
  const departureFlight = location.state?.departure;
  const returnFlight = location.state?.return;

  const isRoundTrip = departureFlight && returnFlight;

  const departureSegments = departureFlight?.itinerary || [];
  const returnSegments = returnFlight?.itinerary || [];
  const segments = flight?.itinerary || [];
  const activeSegments = isRoundTrip ? departureSegments : segments;
  const navigate = useNavigate();
  const [paymentMode, setPaymentMode] = useState("");
  const [showModal, setShowModal] = useState(false);
  const airlineLogos = {
    "SpiceJet": "/logos/spicejet.png",
    "Jazera Airways": "/logos/jazeera.png",
    "Thai AirAsia":"/logos/Thaiairasia.png",
    "AirAsia":"/logos/Thaiairasia.png"
  
    
  };
  const [selectedBaggage, setSelectedBaggage] = useState("");
  const [addonAmount, setAddonAmount] = useState(0);
  const [selectedMeals, setSelectedMeals] = useState({});
  const [mealAddonAmount, setMealAddonAmount] = useState(0);
  const [gstRequired, setGstRequired] = useState(false);
  const [traveller, setTraveller] = useState({
    title: "",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    dob: "",
  });
  // Handle dropdown change per segment
  const handleMealChange = (segmentIndex, value) => {
    setSelectedMeals(prev => ({
      ...prev,
      [segmentIndex]: value
    }));
  };

  // Confirm meals
  const confirmMeals = () => {
    const total = Object.values(selectedMeals).reduce(
      (sum, val) => sum + Number(val || 0),
      0
    );
    setMealAddonAmount(total);
  };

  // Clear meals
  const clearMeals = () => {
    setSelectedMeals({});
    setMealAddonAmount(0);
  };

  const [errors, setErrors] = useState({});
  const validateForm = () => {
    const newErrors = {};

    if (!traveller.title) newErrors.title = "Title is required";

    if (!traveller.firstName)
      newErrors.firstName = "First Name is required";

    if (!traveller.lastName)
      newErrors.lastName = "Last Name is required";

    if (!traveller.email)
      newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(traveller.email))
      newErrors.email = "Invalid email format";

    if (!traveller.phone)
      newErrors.phone = "Phone number is required";
    else if (!/^\d{10}$/.test(traveller.phone))
      newErrors.phone = "Phone number must be 10 digits";

    if (!traveller.dob)
      newErrors.dob = "Date of Birth is required";

    if (!paymentMode)
      newErrors.paymentMode = "Payment mode is required";

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };
  const baseFare = isRoundTrip
    ? departureFlight.fareDetails?.reduce((s, f) => s + f.baseFare, 0) +
    returnFlight.fareDetails?.reduce((s, f) => s + f.baseFare, 0)
    : flight?.fareDetails?.reduce((s, f) => s + f.baseFare, 0);

  const taxFare = isRoundTrip
    ? departureFlight.fareDetails?.reduce((s, f) => s + f.tax, 0) +
    returnFlight.fareDetails?.reduce((s, f) => s + f.tax, 0)
    : flight?.fareDetails?.reduce((s, f) => s + f.tax, 0);
  const totalFlightPrice = isRoundTrip
    ? departureFlight.price + returnFlight.price
    : flight.price;
  const mealSegments = isRoundTrip
    ? [...departureSegments, ...returnSegments]
    : segments;
  const modalDepartureSegments = isRoundTrip
    ? departureFlight?.itinerary || []
    : flight?.itinerary || [];

  const modalReturnSegments = isRoundTrip
    ? returnFlight?.itinerary || []
    : [];
  return (
    <div className="review-page">

      {/* HEADER */}
      <div className="review-header">

        <div className="back-button" onClick={() => navigate(-1)}>
          ← Back to Results
        </div>

        <div className="review-title">
          Review Your Booking
        </div>
        <div >


          <button className="back-button" onClick={() => navigate("/booking")}>
            Go to Booking History
          </button>
        </div>
      </div>


      <div className="review-container">

        {/* LEFT SIDE */}
        <div className="review-left">

          {/* ================= FLIGHT DETAILS ================= */}
          <div className="card">
            <h3 className="section-title">Flight Details</h3>

            <div className="route-row">
              <div className="route-heading">
                {isRoundTrip
                  ? `${departureFlight.from} - ${departureFlight.to} / ${returnFlight.from} - ${returnFlight.to}`
                  : `${flight.from} - ${flight.to}`}
              </div>

              <div className="travel-date">
                {isRoundTrip ? (
                  <>
                    {new Date(departureSegments[0]?.departure).toLocaleDateString("en-IN", {
                      weekday: "short",
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                    {" / "}
                    {new Date(returnSegments[0]?.departure).toLocaleDateString("en-IN", {
                      weekday: "short",
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </>
                ) : (
                  new Date(segments[0]?.departure).toLocaleDateString("en-IN", {
                    weekday: "short",
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })
                )}
              </div>
            </div>


            <div className="airline-row">
              {/* Airline Row */}
              <div className="airline-header">
                {isRoundTrip ? (
                  <>
                    <img
                      src={airlineLogos[departureFlight.airline] || "/logos/default.png"}
                      className="airline-logo"
                    />
                    <span className="airline-title">
                      {departureFlight.airline} • {departureFlight.flightNumber}
                    </span>
                    <span className="flight-date">
                      {new Date(departureSegments[0]?.departure).toLocaleDateString("en-IN", {
                        weekday: "short",
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                    <br />


                  </>
                ) : (
                  <>
                    <img
                      src={airlineLogos[flight.airline] || "/logos/default.png"}
                      className="airline-logo"
                    />
                    <span className="airline-title">
                      {flight.airline} • {flight.flightNumber}
                    </span>
                  </>
                )}
              </div>
            </div>

            {activeSegments.map((seg, i) => (
              <React.Fragment key={i}>
                <div className="segment-row">

                  <div className="segment-side">
                    <div className="time">
                      {new Date(seg.departure).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>

                    <div className="date">
                      {new Date(seg.departure).toLocaleDateString()}
                    </div>

                    <div className="airport">
                      {seg.from?.name} ({seg.from?.code})
                    </div>

                    <div className="terminal">
                      Terminal: {seg.terminal?.origin || "N/A"}
                    </div>
                  </div>

                  <div className="segment-center">
                    <div className="duration">{seg.duration}</div>
                    <div className="line-wrapper">
                      <span className="dot"></span>
                      <span className="line"></span>
                      <span className="dot"></span>
                    </div>
                  </div>

                  <div className="segment-side right">
                    <div className="time">
                      {new Date(seg.arrival).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>

                    <div className="date">
                      {new Date(seg.arrival).toLocaleDateString()}
                    </div>

                    <div className="airport">
                      {seg.to?.name} ({seg.to?.code})
                    </div>

                    <div className="terminal">
                      Terminal: {seg.terminal?.destination || "N/A"}
                    </div>
                  </div>

                </div>

                {/* LAYOVER */}
                {i < activeSegments.length - 1 &&
                  (isRoundTrip ? departureFlight?.layovers?.[i] : flight?.layovers?.[i]) && (
                    <div className="layover-box">
                      Layover at {(isRoundTrip
                        ? departureFlight.layovers[i].location
                        : flight.layovers[i].location)} •
                      {(isRoundTrip
                        ? departureFlight.layovers[i].duration
                        : flight.layovers[i].duration)}
                    </div>
                  )}
              </React.Fragment>
            ))}
            {isRoundTrip && (
              <>
                <img
                  src={airlineLogos[returnFlight.airline] || "/logos/default.png"}
                  className="airline-logo"
                />
                <span className="airline-title">
                  {returnFlight.airline} • {returnFlight.flightNumber}
                </span>
                <span className="flight-date">
                  {new Date(returnSegments[0]?.departure).toLocaleDateString("en-IN", {
                    weekday: "short",
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </span>

                {returnSegments.map((seg, i) => (
                  <React.Fragment key={i}>
                    <div className="segment-row">

                      <div className="segment-side">
                        <div className="time">
                          {new Date(seg.departure).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>

                        <div className="date">
                          {new Date(seg.departure).toLocaleDateString()}
                        </div>

                        <div className="airport">
                          {seg.from?.name} ({seg.from?.code})
                        </div>

                        <div className="terminal">
                          Terminal: {seg.terminal?.origin || "N/A"}
                        </div>
                      </div>

                      <div className="segment-center">
                        <div className="duration">{seg.duration}</div>
                        <div className="line-wrapper">
                          <span className="dot"></span>
                          <span className="line"></span>
                          <span className="dot"></span>
                        </div>
                      </div>

                      <div className="segment-side right">
                        <div className="time">
                          {new Date(seg.arrival).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>

                        <div className="date">
                          {new Date(seg.arrival).toLocaleDateString()}
                        </div>

                        <div className="airport">
                          {seg.to?.name} ({seg.to?.code})
                        </div>

                        <div className="terminal">
                          Terminal: {seg.terminal?.destination || "N/A"}
                        </div>
                      </div>

                    </div>

                    {/* RETURN LAYOVER */}
                    {i < returnSegments.length - 1 &&
                      returnFlight?.layovers?.[i] && (
                        <div className="layover-box">
                          Layover at {returnFlight.layovers[i].location} • {returnFlight.layovers[i].duration}
                        </div>
                      )}
                  </React.Fragment>
                ))}
              </>
            )}
            <div className="baggage-info">
              Cabin: {segments[0]?.cabinBaggage} |
              Check-in: {segments[0]?.checkinBaggage}
            </div>
          </div>

          {/* ================= TRAVELLER DETAILS ================= */}
          <div className="card">
            <h3 className="section-title">Traveller Details</h3>

            <div className="form-grid">
              <div className="input-group">
                <select
                  className={errors.title ? "input error-input" : "input"}
                  value={traveller.title}
                  onChange={(e) => {
                    setTraveller({ ...traveller, title: e.target.value });

                    setErrors(prev => ({
                      ...prev,
                      title: ""
                    }));
                  }}
                >
                  <option value="">Select Title</option>
                  <option value="Mr">MR</option>
                  <option value="Mrs">MRS</option>
                  <option value="Ms">MS</option>
                </select>

                {errors.title && (
                  <span className="error-text">{errors.title}</span>
                )}
              </div>
              <div className="input-group">
                <input
                  className={errors.firstName ? "input error-input" : "input"}
                  placeholder="First Name"
                  value={traveller.firstName}
                  onChange={(e) => {
                    const lettersOnly = e.target.value.replace(/[^a-zA-Z]/g, "");

                    setTraveller(prev => ({
                      ...prev,
                      firstName: lettersOnly.toUpperCase()
                    }));

                    setErrors(prev => ({
                      ...prev,
                      firstName: ""
                    }));
                  }}
                />
                {errors.firstName && (
                  <span className="error-text">{errors.firstName}</span>
                )}
              </div>


              <div className="input-group">
                <input
                  className={errors.lastName ? "input error-input" : "input"}
                  placeholder="Last Name"
                  value={traveller.lastName}
                  onChange={(e) => {
                    const lettersOnly = e.target.value.replace(/[^a-zA-Z]/g, "");

                    setTraveller(prev => ({
                      ...prev,
                      lastName: lettersOnly.toUpperCase()
                    }));

                    setErrors(prev => ({
                      ...prev,
                      lastName: ""
                    }));
                  }}
                />

                {errors.lastName && (
                  <span className="error-text">{errors.lastName}</span>
                )}
              </div>


              <div className="input-group">
                <input
                  className={errors.email ? "input error-input" : "input"}
                  placeholder="Email"
                  value={traveller.email}
                  onChange={(e) => {
                    setTraveller({ ...traveller, email: e.target.value });

                    setErrors(prev => ({
                      ...prev,
                      email: ""
                    }));
                  }}
                />

                {errors.email && (
                  <span className="error-text">{errors.email}</span>
                )}
              </div>
              <div className="input-group">
                <input
                  className={errors.phone ? "input error-input" : "input"}
                  placeholder="Phone Number"
                  value={traveller.phone}
                  onChange={(e) => {
                    const numbersOnly = e.target.value.replace(/\D/g, "");

                    setTraveller({ ...traveller, phone: numbersOnly });

                    setErrors(prev => ({
                      ...prev,
                      phone: ""
                    }));
                  }}
                />

                {errors.phone && (
                  <span className="error-text">{errors.phone}</span>
                )}
              </div>
              <div className="input-group">
                <input
                  type="date"
                  className={errors.dob ? "input error-input" : "input"}
                  value={traveller.dob}
                  max={new Date().toISOString().split("T")[0]}
                  onChange={(e) => {
                    setTraveller({ ...traveller, dob: e.target.value });

                    setErrors(prev => ({
                      ...prev,
                      dob: ""
                    }));
                  }}
                />

                {errors.dob && (
                  <span className="error-text">{errors.dob}</span>
                )}
              </div>
            </div>
          </div>

          {/* ================= GST DETAILS ================= */}
          <div className="card">
            <h3 className="section-title">GST Details</h3>

            <div className="gst-container">
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={gstRequired}
                  onChange={() => setGstRequired(!gstRequired)}
                />
                Use GST for this Booking
              </label>
            </div>
            {gstRequired && (
              <div className="form-grid">
                <input placeholder="GST Number" />

              </div>
            )}
          </div>

          {/* BAGGAGE */}
          <div className="card">
            <h3 className="section-title">Baggage</h3>

            {/* Header Row */}
            <div className="baggage-header">
              <div>Pax Type</div>
              <div>Segment</div>
              <div>Baggage</div>
            </div>

            {/* Data Row */}
            <div className="baggage-row">
              <div className="pax-col">ADULT 1</div>

              <div className="segment-col">
                {isRoundTrip
                  ? `${departureFlight.from} - ${departureFlight.to} / ${returnFlight.from} - ${returnFlight.to}`
                  : `${flight.from} - ${flight.to}`}
              </div>

              <div className="baggage-col">
                <select
                  className="baggage-dropdown"
                  value={selectedBaggage}
                  onChange={(e) => setSelectedBaggage(e.target.value)}
                >
                  <option value="">--Select--</option>
                  <option value="1800">3-kg - INR 1800</option>
                  <option value="2250">5-kg - INR 2250</option>
                  <option value="4500">10-kg - INR 4500</option>
                  <option value="6750">15-kg - INR 6750</option>
                  <option value="9000">20-kg - INR 9000</option>
                  <option value="13500">30-kg - INR 13500</option>
                </select>
                <div className="baggage-buttons">

                  <button
                    className="confirm-btn-small"
                    onClick={() => {
                      if (selectedBaggage) {
                        setAddonAmount(Number(selectedBaggage));
                      }
                    }}
                  >
                    Confirm
                  </button>

                  <button
                    className="clear-btn-small"
                    onClick={() => {
                      setSelectedBaggage("");
                      setAddonAmount(0);
                    }}
                  >
                    Clear
                  </button>

                </div>

              </div>
            </div>
          </div>
          {/* ================= MEALS ================= */}
          <div className="card">
            <h3 className="section-title">Meals</h3>

            <div className="baggage-header">
              <div>Pax Type</div>
              <div>Segment</div>
              <div>Meal</div>
            </div>
            {mealSegments.map((segment, i) => (
              <div className="baggage-row" key={i}>
                <div className="pax-col">ADULT 1</div>

                <div className="segment-col">
                  {segment.from?.code} - {segment.to?.code}
                </div>
                <div className="baggage-col">
                  <select
                    className="baggage-dropdown"
                    value={selectedMeals[i] || ""}
                    onChange={(e) => handleMealChange(i, e.target.value)}
                  >
                    <option value="">--Select--</option>
                    <option value="300">Veg Meal - INR 300</option>
                    <option value="350">Non-Veg Meal - INR 350</option>
                    <option value="250">Snack - INR 250</option>
                  </select>
                </div>
              </div>
            ))}

            <div className="baggage-buttons" style={{ marginTop: "10px" }}>
              <button className="confirm-btn-small" onClick={confirmMeals}>
                Confirm
              </button>
              <button className="clear-btn-small" onClick={clearMeals}>
                Clear
              </button>
            </div>
          </div>

        </div>
        {/* RIGHT SIDE - FARE SUMMARY */}
        <div className="review-right">
          <div className="fare-card">

            <h3 className="fare-title">Fare-summary</h3>

            <div className="fare-route">
              {isRoundTrip
                ? `${departureFlight.from} - ${departureFlight.to} / ${returnFlight.from} - ${returnFlight.to}`
                : `${flight.from} - ${flight.to}`} | 1 Adults
            </div>

            <div className="fare-row">
              <span>Base Price</span>
              <span>INR {baseFare}</span>
            </div>

            <div className="fare-row">
              <span>Taxes and Surcharges</span>
              <span>INR {taxFare}</span>
            </div>

            <div className="fare-row">
              <span>Discount(-)</span>
              <span>INR 0</span>
            </div>

            <div className="fare-row">

              <span>Addon's</span>
              <span>INR {addonAmount + mealAddonAmount}</span>

            </div>

            <div className="fare-total">
              <span>Total Amount</span>
              <span className="total-price">
                INR {totalFlightPrice + addonAmount + mealAddonAmount}
              </span>
            </div>

            <div className="payment-section">
              <label>Payment Mode</label>
              <select
                className="payment-dropdown"
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value)}
              >
                <option value="">Select</option>
                <option value="Credit">Credit</option>
                <option value="Topup">Topup</option>
              </select>
              {errors.paymentMode && (
                <div className="error">{errors.paymentMode}</div>
              )}
            </div>

            <div className="fare-buttons">
              <button
                className="book-btn"
                onClick={() => {
                  if (validateForm()) {
                    setShowModal(true);
                  }
                }}
              >
                BOOK
              </button>
              <button></button>
            </div>
          </div>
        </div>


      </div>
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">

            {/* HEADER */}
            <div className="modal-header">
              <h3>Flight Details</h3>
            </div>

            {/* BODY */}
            <div className="modal-body">
              <div className="card">

                <div className="route-row">
                  <div className="route-heading">
                    {isRoundTrip
                      ? `${departureFlight.from} - ${departureFlight.to} / ${returnFlight.from} - ${returnFlight.to}`
                      : `${flight.from} - ${flight.to}`}
                  </div>

                  <div className="travel-date">
                    {isRoundTrip ? (
                      <>
                        {new Date(modalDepartureSegments[0]?.departure).toLocaleDateString("en-IN", {
                          weekday: "short",
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                        {" / "}
                        {new Date(modalReturnSegments[0]?.departure).toLocaleDateString("en-IN", {
                          weekday: "short",
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </>
                    ) : (
                      new Date(segments[0]?.departure).toLocaleDateString("en-IN", {
                        weekday: "short",
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })
                    )}
                  </div>
                </div>


                <div className="airline-row">
                  {/* Airline Row */}
                  <div className="airline-header">
                    <img
                      src={
                        airlineLogos[
                        isRoundTrip ? departureFlight?.airline : flight?.airline
                        ] || "/logos/default.png"
                      }
                      className="airline-logo"
                    />

                    <span className="airline-title">
                      {isRoundTrip
                        ? `${departureFlight?.airline} • ${departureFlight?.flightNumber}`
                        : `${flight?.airline} • ${flight?.flightNumber}`}
                    </span>
                  </div>
                </div>

                {modalDepartureSegments.map((seg, i) => (
                  <React.Fragment key={i}>
                    <div className="segment-row">

                      {/* DEPARTURE */}
                      <div className="segment-side">
                        <div className="time">
                          {new Date(seg.departure).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                        <div className="date">
                          {new Date(seg.departure).toLocaleDateString()}
                        </div>
                        <div className="airport">
                          {seg.from?.name} ({seg.from?.code})
                        </div>

                        <div className="terminal">
                          Terminal: {seg.terminal?.origin || "N/A"}
                        </div>
                      </div>

                      {/* CENTER */}
                      <div className="segment-center">
                        <div className="duration">{seg.duration}</div>
                        <div className="line-wrapper">
                          <span className="dot"></span>
                          <span className="line"></span>
                          <span className="dot"></span>
                        </div>
                      </div>

                      {/* ARRIVAL */}
                      <div className="segment-side right">
                        <div className="time">
                          {new Date(seg.arrival).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                        <div className="date">
                          {new Date(seg.arrival).toLocaleDateString()}
                        </div>
                        <div className="airport">
                          {seg.to?.name} ({seg.to?.code})
                        </div>

                        <div className="terminal">
                          Terminal: {seg.terminal?.destination || "N/A"}
                        </div>
                      </div>

                    </div>
                    {i < modalDepartureSegments.length - 1 &&
                      (isRoundTrip
                        ? departureFlight?.layovers?.[i]
                        : flight?.layovers?.[i]) && (
                        <div className="layover-box">
                          Layover at{" "}
                          {isRoundTrip
                            ? departureFlight.layovers[i].location
                            : flight.layovers[i].location} •{" "}
                          {isRoundTrip
                            ? departureFlight.layovers[i].duration
                            : flight.layovers[i].duration}
                        </div>
                      )}
                  </React.Fragment>
                ))}
                {isRoundTrip && (
                  <>
                    <div className="airline-header">
                      <img
                        src={airlineLogos[returnFlight?.airline] || "/logos/default.png"}
                        className="airline-logo"
                      />

                      <span className="airline-title">
                        {returnFlight?.airline} • {returnFlight?.flightNumber}
                      </span>
                    </div>

                    {modalReturnSegments.map((seg, i) => (
                      <React.Fragment key={i}>
                        <div className="segment-row">
                          <div className="segment-side">
                            <div className="time">
                              {new Date(seg.departure).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </div>

                            <div className="date">
                              {new Date(seg.departure).toLocaleDateString()}
                            </div>

                            <div className="airport">
                              {seg.from?.name} ({seg.from?.code})
                            </div>
                          </div>

                          <div className="segment-center">
                            <div className="duration">{seg.duration}</div>
                          </div>

                          <div className="segment-side right">
                            <div className="time">
                              {new Date(seg.arrival).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </div>

                            <div className="date">
                              {new Date(seg.arrival).toLocaleDateString()}
                            </div>

                            <div className="airport">
                              {seg.to?.name} ({seg.to?.code})
                            </div>
                          </div>
                        </div>

                        {/* RETURN LAYOVER */}
                        {i < modalReturnSegments.length - 1 &&
                          returnFlight?.layovers?.[i] && (
                            <div className="layover-box">
                              Layover at {returnFlight.layovers[i].location} •{" "}
                              {returnFlight.layovers[i].duration}
                            </div>
                          )}
                      </React.Fragment>
                    ))}
                  </>
                )}
                <div className="baggage-info">
                  Cabin: {(isRoundTrip ? departureSegments[0] : segments[0])?.cabinBaggage} |
                  Check-in: {(isRoundTrip ? departureSegments[0] : segments[0])?.checkinBaggage}
                </div>
              </div>

            </div>

            {/* FOOTER BUTTONS */}
            <div className="modal-footer">
              <button
                className="btn-close"
                onClick={() => setShowModal(false)}
              >
                Close
              </button>

              <button
                className="btn-continue"
                onClick={() => {
                  setShowModal(false);
                  navigate("/ticket", {
                    state: {
                      flight,
                      departureFlight,
                      returnFlight,
                      traveller,
                      selectedBaggage,
                      selectedMeals,
                      addonAmount,
                      mealAddonAmount,
                      paymentMode,
                      totalAmount: totalFlightPrice + addonAmount + mealAddonAmount
                    }
                  });
                }}
              >
                Continue
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default ReviewBooking;   