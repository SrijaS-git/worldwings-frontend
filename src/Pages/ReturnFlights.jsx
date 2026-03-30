import React, { useState, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaPlane } from "react-icons/fa";
import "../Styles/ResultsPage.css";

const ReturnFlights = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [expandedFlightDep, setExpandedFlightDep] = useState(null);
  const [expandedFlightRet, setExpandedFlightRet] = useState(null);
  const [activeTabDep, setActiveTabDep] = useState("itinerary");
  const [activeTabRet, setActiveTabRet] = useState("itinerary");
  const [bookingLoading, setBookingLoading] = useState(false);
  const [expandedRow, setExpandedRow] = useState(null); // index of expanded round-trip
  const [activeTab, setActiveTab] = useState("itinerary"); // tab for the expanded section
  const departureFlights = location.state?.departureFlights || [];
  const returnFlights = location.state?.returnFlights || [];
  const fromCity = location.state?.from;
  const toCity = location.state?.to;
  const departDate = location.state?.departDate;
  const returnDate = location.state?.returnDate;
  const [stopFilter, setStopFilter] = useState("ALL");
  const [durationFilter, setDurationFilter] = useState([]);
  const [departureTimeFilter, setDepartureTimeFilter] = useState([]);
  const [arrivalTimeFilter, setArrivalTimeFilter] = useState([]);
  const handleMultiFilter = (e, value, state, setState) => {
    if (e.target.checked) {
      setState([...state, value]);
    } else {
      setState(state.filter((item) => item !== value));
    }
  };
  const airlineLogos = {
    "SpiceJet": "/logos/spicejet.png",
    "Jazera Airways": "/logos/jazeera.png",
    "Thai AirAsia":"/logos/Thaiairasia.png",
    "AirAsia":"/logos/Thaiairasia.png"
  
  };
const filteredDepartureFlights = useMemo(() => {

  return departureFlights.filter((flight) => {

    /* STOP FILTER */
    if (stopFilter === "NONSTOP" && flight.stops !== 0) return false;
    if (stopFilter === "ONE" && flight.stops !== 1) return false;
    if (stopFilter === "MORE" && flight.stops < 2) return false;

    /* DURATION FILTER */
    if (durationFilter.length > 0) {

      const dep = new Date(flight.departure);
      const arr = new Date(flight.arrival);

      const durationHours = (arr - dep) / (1000 * 60 * 60);

      let match = false;

      durationFilter.forEach((range) => {
        if (range === "00-03" && durationHours <= 3) match = true;
        if (range === "03-06" && durationHours > 3 && durationHours <= 6) match = true;
        if (range === "06+" && durationHours > 6) match = true;
      });

      if (!match) return false;
    }

    /* DEPARTURE TIME FILTER */
    if (departureTimeFilter.length > 0) {

      const hour = new Date(flight.departure).getHours();

      let match = false;

      departureTimeFilter.forEach((slot) => {
        if (slot === "MORNING" && hour >= 6 && hour < 12) match = true;
        if (slot === "AFTERNOON" && hour >= 12 && hour < 18) match = true;
        if (slot === "NIGHT" && (hour >= 18 || hour < 6)) match = true;
      });

      if (!match) return false;
    }

    /* ARRIVAL TIME FILTER */
    if (arrivalTimeFilter.length > 0) {

      const hour = new Date(flight.arrival).getHours();

      let match = false;

      arrivalTimeFilter.forEach((slot) => {
        if (slot === "MORNING" && hour >= 6 && hour < 12) match = true;
        if (slot === "AFTERNOON" && hour >= 12 && hour < 18) match = true;
        if (slot === "NIGHT" && (hour >= 18 || hour < 6)) match = true;
      });

      if (!match) return false;
    }

    return true;

  });

}, [departureFlights, stopFilter, durationFilter, departureTimeFilter, arrivalTimeFilter]);
  // SORTING AND FILTER LOGIC (optional, reuse if needed)
  const [sortColumn, setSortColumn] = useState("price");
  const [sortArrows, setSortArrows] = useState({
    departure: "asc",
    duration: "asc",
    arrival: "asc",
    price: "asc",
  });
  const resetAllFilters = () => {
    setStopFilter("ALL");
    setDurationFilter([]);
    setDepartureTimeFilter([]);
    setArrivalTimeFilter([]);
  };
  const calculateDuration = (departure, arrival) => {
    const dep = new Date(departure);
    const arr = new Date(arrival);
    const diff = (arr - dep) / (1000 * 60);
    const hours = Math.floor(diff / 60);
    const minutes = Math.floor(diff % 60);
    return `${hours}h ${minutes}m`;
  };

  if (bookingLoading) {
    return (
      <div className="loader-container">
        <FaPlane className="plane-loader" />
        <h3>Processing Booking...</h3>
      </div>
    );
  }

  return (
    <div className="results-wrapper">
      <div className="results-navbar">
        <div className="navbar-content">
          <div className="route-section">
            <h2>{fromCity} ↔ {toCity}</h2>
          </div>
          <div className="date-section">
            {departDate && <span className="date-pill">Departure: {departDate}</span>}
            {returnDate && <span className="date-pill">Return: {returnDate}</span>}
          </div>
        </div>
      </div>

      <div className="main-layout">
        {/* LEFT FILTER */}
        <div className="left-filter">
          <div className="filter-header">
            <h3>Filters</h3>
            <span className="reset-link" onClick={resetAllFilters}>RESET ALL</span>
          </div>

          {/* Stops */}
          <div className="filter-section">
            <h4>Stops</h4>
            {["ALL", "NONSTOP", "ONE", "MORE"].map((stop) => (
              <label key={stop}>
                <input type="radio" name="stops"
                  checked={stopFilter === stop} onChange={() => setStopFilter(stop)} />
                {stop === "ALL" ? "All" : stop === "NONSTOP" ? "Non Stop" : stop === "ONE" ? "One Stop" : "1+ Stop"}
              </label>
            ))}
          </div>

          {/* Duration */}
          <div className="filter-section">
            <h4>Duration</h4>
            {["00-03", "03-06", "06+"].map((range) => (
              <label key={range}>
                <input type="checkbox"
                  checked={durationFilter.includes(range)}
                  onChange={(e) => handleMultiFilter(e, range, durationFilter, setDurationFilter)}
                />
                {range === "00-03" ? "00-03 Hours" : range === "03-06" ? "03-06 Hours" : "Above 06 Hours"}
              </label>
            ))}
          </div>

          {/* Departure & Arrival Time */}
          {["Departure", "Arrival"].map((type) => (
            <div className="filter-section" key={type}>
              <h4>{type} Time</h4>
              {["MORNING", "AFTERNOON", "NIGHT"].map((slot) => (
                <label key={slot}>
                  <input type="checkbox"
                    checked={(type === "Departure" ? departureTimeFilter : arrivalTimeFilter).includes(slot)}
                    onChange={(e) => handleMultiFilter(
                      e, slot, type === "Departure" ? departureTimeFilter : arrivalTimeFilter,
                      type === "Departure" ? setDepartureTimeFilter : setArrivalTimeFilter
                    )}
                  />
                  {slot === "MORNING" ? "06AM-12PM" : slot === "AFTERNOON" ? "12PM-06PM" : "06PM-06AM"}
                </label>
              ))}
            </div>
          ))}

        </div>

        {/* RIGHT CONTENT - ROW MODEL */}

        <div className="right-content">
         {filteredDepartureFlights.length === 0 || returnFlights.length === 0 ? (
            <div className="no-flights">No flights found</div>

          ) : (
            filteredDepartureFlights.map((depFlight, index) => {

              const retFlight = returnFlights.find(
                (ret) => ret.airline === depFlight.airline
              );

              if (!retFlight) return null; // skip if airline not matching

              return (
                <div key={index} className="roundtrip-card">
                  <div className="route-summary">
                    <div className="route-left">
                      {depFlight.from} → {depFlight.to}
                    </div>

                    <div ></div>

                    <div className="route-right">
                      {retFlight.from} → {retFlight.to}
                    </div>
                  </div>
                  {/* TOP SECTION */}
                  <div className="roundtrip-top">

                    {/* DEPARTURE CARD */}
                    <div className="flight-card-mini">

                      <div className="airline-col">
                        <img
                          src={airlineLogos[depFlight.airline] || "/logos/default.png"}
                          alt={depFlight.airline}
                          className="airline-logo"
                        />
                        <div>
                          <div className="airline-name">{depFlight.airline}</div>
                          <div className="flight-number">{depFlight.flightNumber}</div>
                        </div>
                      </div>

                      <div>
                        <div className="time">
                          {new Date(depFlight.departure).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </div>
                        <div className="city">{depFlight.from}</div>
                        <div className="date">{new Date(depFlight.departure).toLocaleDateString()}</div>
                      </div>

                      <div className="duration-col">
                        <div className="duration-time">
                          {calculateDuration(depFlight.departure, depFlight.arrival)}
                        </div>
                        <div className="line-wrapper">
                          <span className="dot"></span>
                          <span className="line"></span>
                          <FaPlane className="plane-icon" />
                          <span className="line"></span>
                          <span className="dot"></span>
                        </div>
                        <div className="stops">
                          {depFlight.stops === 0 ? "Non Stop" : `${depFlight.stops} Stop`}
                        </div>
                      </div>

                      <div>
                        <div className="time">
                          {new Date(depFlight.arrival).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </div>
                        <div className="city">{depFlight.to}</div>
                        <div className="date">{new Date(depFlight.arrival).toLocaleDateString()}</div>
                      </div>
                    </div>

                    {/* VERTICAL DOTTED LINE */}
                    <div className="vertical-divider"></div>

                    {/* RETURN CARD */}
                    <div className="flight-card-mini">

                      <div className="airline-col">
                        <img
                          src={airlineLogos[retFlight.airline] || "/logos/default.png"}
                          alt={retFlight.airline}
                          className="airline-logo"
                        />
                        <div>
                          <div className="airline-name">{retFlight.airline}</div>
                          <div className="flight-number">{retFlight.flightNumber}</div>
                        </div>
                      </div>

                      <div>
                        <div className="time">
                          {new Date(retFlight.departure).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </div>
                        <div className="city">{retFlight.from}</div>
                        <div className="date">{new Date(retFlight.departure).toLocaleDateString()}</div>
                      </div>

                      <div className="duration-col">
                        <div className="duration-time">
                          {calculateDuration(retFlight.departure, retFlight.arrival)}
                        </div>
                        <div className="line-wrapper">
                          <span className="dot"></span>
                          <span className="line"></span>
                          <FaPlane className="plane-icon" />
                          <span className="line"></span>
                          <span className="dot"></span>
                        </div>
                        <div className="stops">
                          {retFlight.stops === 0 ? "Non Stop" : `${retFlight.stops} Stop`}
                        </div>
                      </div>

                      <div>
                        <div className="time">
                          {new Date(retFlight.arrival).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </div>
                        <div className="city">{retFlight.to}</div>
                        <div className="date">{new Date(retFlight.arrival).toLocaleDateString()}</div>
                      </div>

                      <div className="price-col">
                        <div className="total-price-col">
                          <div className="price">
                            {depFlight.currency} {depFlight.price + retFlight.price}
                          </div>

                          <div className="refund-tag">
                            {depFlight.refundable && retFlight.refundable
                              ? "Refundable"
                              : "Non Refundable"}
                          </div>
                        </div>
                      </div>

                    </div>

                  </div>

                  {/* BOTTOM SECTION */}
                  <div className="roundtrip-bottom">

                    {/* LEFT SIDE - VIEW DETAILS */}
                    <button
                      className="view-details-btn"
                      onClick={() => setExpandedRow(expandedRow === index ? null : index)}
                    >
                      {expandedRow === index ? "Hide Details" : "View Details"}
                    </button>

                    {/* RIGHT SIDE - BOOK */}
                    <button
                      className="book-btn"
                      onClick={() => {
                        setBookingLoading(true);
                        setTimeout(() => {
                          navigate("/review-booking", {
                            state: { departure: depFlight, return: retFlight },
                          });
                        }, 1000);
                      }}
                    >
                      BOOK
                    </button>



                  </div>

                  {/* EXPANDED SECTION */}
                  {expandedRow === index && (
                    <div className="expanded-section">
                      {/* Tabs */}
                      <div className="tabs">
                        <button className={activeTab === "itinerary" ? "active-tab" : ""} onClick={() => setActiveTab("itinerary")}>Itinerary</button>
                        <button className={activeTab === "fare" ? "active-tab" : ""} onClick={() => setActiveTab("fare")}>Fare</button>
                      </div>

                      {activeTab === "itinerary" && (
                        <div className="itinerary-wrapper">
                          {/* Departure */}
                          <h4>Departure</h4>
                          {depFlight.itinerary?.map((seg, i) => (
                            <div key={i} className="segment-card">
                              <div className="segment-top">
                                <div className="segment-side left">
                                  <div className="airport">{seg.from?.name} ({seg.from?.code})</div>
                                  <div className="time">
                                    {new Date(seg.departure).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                  </div>
                                  <div className="date">{new Date(seg.departure).toLocaleDateString()}</div>
                                  <div className="terminal">Terminal {seg.terminal?.origin || "N/A"}</div>
                                </div>

                                <div className="segment-center">
                                  <div className="duration">{seg.duration}</div>
                                  <div className="duration-line">
                                    <span className="dot"></span>
                                    <span className="short-line"></span>
                                    <span className="dot"></span>
                                  </div>
                                </div>

                                <div className="segment-side right">
                                  <div className="airport">{seg.to?.name} ({seg.to?.code})</div>
                                  <div className="time">
                                    {new Date(seg.arrival).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                  </div>
                                  <div className="date">{new Date(seg.arrival).toLocaleDateString()}</div>
                                  <div className="terminal">Terminal {seg.terminal?.destination || "N/A"}</div>
                                </div>
                              </div>

                              <div className="segment-bottom">
                                Cabin: {seg.cabinBaggage} | Check-in: {seg.checkinBaggage}
                              </div>

                              {i < depFlight.itinerary.length - 1 && depFlight.layovers?.[i] && (
                                <div className="layover-box">
                                  Layover at {depFlight.layovers[i].location} • {depFlight.layovers[i].duration}
                                </div>
                              )}
                            </div>
                          ))}

                          {/* Return */}
                          <h4>Return</h4>
                          {retFlight.itinerary?.map((seg, i) => (
                            <div key={i} className="segment-card">
                              <div className="segment-top">
                                <div className="segment-side left">
                                  <div className="airport">{seg.from?.name} ({seg.from?.code})</div>
                                  <div className="time">
                                    {new Date(seg.departure).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                  </div>
                                  <div className="date">{new Date(seg.departure).toLocaleDateString()}</div>
                                  <div className="terminal">Terminal {seg.terminal?.origin || "N/A"}</div>
                                </div>

                                <div className="segment-center">
                                  <div className="duration">{seg.duration}</div>
                                  <div className="duration-line">
                                    <span className="dot"></span>
                                    <span className="short-line"></span>
                                    <span className="dot"></span>
                                  </div>
                                </div>

                                <div className="segment-side right">
                                  <div className="airport">{seg.to?.name} ({seg.to?.code})</div>
                                  <div className="time">
                                    {new Date(seg.arrival).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                  </div>
                                  <div className="date">{new Date(seg.arrival).toLocaleDateString()}</div>
                                  <div className="terminal">Terminal {seg.terminal?.destination || "N/A"}</div>
                                </div>
                              </div>

                              <div className="segment-bottom">
                                Cabin: {seg.cabinBaggage} | Check-in: {seg.checkinBaggage}
                              </div>

                              {i < retFlight.itinerary.length - 1 && retFlight.layovers?.[i] && (
                                <div className="layover-box">
                                  Layover at {retFlight.layovers[i].location} • {retFlight.layovers[i].duration}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      {activeTab === "fare" && (
                        <div className="fare-wrapper">
                          <table className="fare-table">
                            <thead>
                              <tr>
                                <th>Pax Type</th>
                                <th>Base Fare</th>
                                <th>Tax</th>
                                <th>Total Per Pax</th>
                                <th>No Of Pax</th>
                                <th>Total</th>
                              </tr>
                            </thead>
                            <tbody>
                              {/* Combine fares for both flights */}
                              {depFlight.fareDetails?.map((f, idx) => {
                                const retFare = retFlight.fareDetails?.[idx];
                                return (
                                  <tr key={idx}>
                                    <td>{f.paxType}</td>
                                    <td>{f.baseFare + (retFare?.baseFare || 0)}</td>
                                    <td>{f.tax + (retFare?.tax || 0)}</td>
                                    <td>{f.totalPerPax + (retFare?.totalPerPax || 0)}</td>
                                    <td>{f.noOfPax}</td>
                                    <td>{f.total + (retFare?.total || 0)}</td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      )}



                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>

  );
};

export default ReturnFlights;