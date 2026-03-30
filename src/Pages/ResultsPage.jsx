import React, { useMemo, useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { FaPlane } from "react-icons/fa";
import "../Styles/ResultsPage.css";
import { useNavigate } from "react-router-dom";


const ResultsPage = () => {
  const location = useLocation();
  const [expandedFlight, setExpandedFlight] = useState(null);
  const [activeTab, setActiveTab] = useState("itinerary");
  const navigate = useNavigate();
  const [bookingLoading, setBookingLoading] = useState(false);
  const airlineLogos = {
    "SpiceJet": "/logos/spicejet.png",
     "Jazera Airways":"/logos/jazeera.png"
  };
  // ✅ MOVE stopFilter declaration up here
  const [stopFilter, setStopFilter] = useState("ALL");
  const [durationFilter, setDurationFilter] = useState([]);
  const [departureTimeFilter, setDepartureTimeFilter] = useState([]);
  const [arrivalTimeFilter, setArrivalTimeFilter] = useState([]);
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

  const flights = useMemo(() => {
    return location.state?.flights || [];
  }, [location.state]);





  const handleMultiFilter = (e, value, state, setState) => {
    if (e.target.checked) {
      setState([...state, value]);
    } else {
      setState(state.filter((item) => item !== value));
    }
  };

  const filteredFlights = flights.filter((flight) => {

    // Stops filter
    if (stopFilter === "NONSTOP" && flight.stops !== 0) return false;
    if (stopFilter === "ONE" && flight.stops !== 1) return false;
    if (stopFilter === "MORE" && flight.stops < 2) return false;

    // Duration filter
    const durationMinutes =
      (new Date(flight.arrival) - new Date(flight.departure)) / (1000 * 60);
    const durationHours = durationMinutes / 60;

    if (durationFilter.length > 0) {
      const match = durationFilter.some((range) => {
        if (range === "00-03") return durationHours <= 3;
        if (range === "03-06") return durationHours > 3 && durationHours <= 6;
        if (range === "06+") return durationHours > 6;
        return false;
      });
      if (!match) return false;
    }

    // Departure time filter
    const depHour = new Date(flight.departure).getHours();
    if (departureTimeFilter.length > 0) {
      const match = departureTimeFilter.some((time) => {
        if (time === "MORNING") return depHour >= 6 && depHour < 12;
        if (time === "AFTERNOON") return depHour >= 12 && depHour < 18;
        if (time === "NIGHT") return depHour >= 18 || depHour < 6;
        return false;
      });
      if (!match) return false;
    }

    // Arrival time filter
    const arrHour = new Date(flight.arrival).getHours();
    if (arrivalTimeFilter.length > 0) {
      const match = arrivalTimeFilter.some((time) => {
        if (time === "MORNING") return arrHour >= 6 && arrHour < 12;
        if (time === "AFTERNOON") return arrHour >= 12 && arrHour < 18;
        if (time === "NIGHT") return arrHour >= 18 || arrHour < 6;
        return false;
      });
      if (!match) return false;
    }

    return true;
  });


  const sortedFlights = useMemo(() => {
    return [...filteredFlights].sort((a, b) => {
      let aValue;
      let bValue;

      if (sortColumn === "price") {
        aValue = Number(a.price);
        bValue = Number(b.price);
      }
      else if (sortColumn === "departure") {
        aValue = new Date(a.departure).getTime();
        bValue = new Date(b.departure).getTime();
      }
      else if (sortColumn === "arrival") {
        aValue = new Date(a.arrival).getTime();
        bValue = new Date(b.arrival).getTime();
      }
      else if (sortColumn === "duration") {
        aValue = new Date(a.arrival) - new Date(a.departure);
        bValue = new Date(b.arrival) - new Date(b.departure);
      }

      // Secondary sort (if equal values)
      if (aValue === bValue) {
        return new Date(a.departure) - new Date(b.departure);
      }

      return sortArrows[sortColumn] === "asc"
        ? aValue - bValue
        : bValue - aValue;
    });
  }, [filteredFlights, sortColumn, sortArrows]);




  const handleSort = (column) => {
    setSortArrows((prev) => {
      const newDirection = prev[column] === "asc" ? "desc" : "asc";

      return {
        departure: "asc",
        duration: "asc",
        arrival: "asc",
        price: "asc",
        [column]: newDirection,
      };
    });

    setSortColumn(column);
  };






  const fromCity = location.state?.from || "";
  const toCity = location.state?.to || "";
  const departDate = location.state?.departDate || "";
  const returnDate = location.state?.returnDate || "";

  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const calculateDuration = (departure, arrival) => {
    const dep = new Date(departure);
    const arr = new Date(arrival);
    const diff = (arr - dep) / (1000 * 60);
    const hours = Math.floor(diff / 60);
    const minutes = Math.floor(diff % 60);
    return `${hours}h ${minutes}m`;
  };

  if (loading) {
    return (
      <div className="loader-container">
        <FaPlane className="plane-loader" />
        <h3>Searching Flights...</h3>
      </div>
    );
  }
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

      {/* ✅ UPDATED NAVBAR */}
      <div className="results-navbar">
        <div className="navbar-content">
          <div className="route-section">
            <h2>{fromCity} to {toCity}</h2>
          </div>

          <div className="date-section">
            {departDate && (
              <span className="date-pill">
                Departure: {departDate}
              </span>
            )}

            {returnDate && (
              <span className="date-pill">
                Return: {returnDate}
              </span>
            )}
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

          <div className="filter-sections-wrapper">
            {/* You already have Stops, Duration, Departure, Arrival filters below */}
          </div>

          {/* Stops */}
          <div className="filter-section">
            <h4>Stops</h4>
            <label>
              <input
                type="radio"
                name="stops"
                onChange={() => setStopFilter("ALL")}
                checked={stopFilter === "ALL"}
              />
              All
            </label>

            <label>
              <input
                type="radio"
                name="stops"
                onChange={() => setStopFilter("NONSTOP")}
                checked={stopFilter === "NONSTOP"}
              />
              Non Stop
            </label>

            <label>
              <input
                type="radio"
                name="stops"
                onChange={() => setStopFilter("ONE")}
                checked={stopFilter === "ONE"}
              />
              One Stop
            </label>

            <label>
              <input
                type="radio"
                name="stops"
                onChange={() => setStopFilter("MORE")}
                checked={stopFilter === "MORE"}
              />
              1+ Stop
            </label>
          </div>

          {/* Duration */}
          <div className="filter-section">
            <h4>Duration</h4>

            <label>
              <input
                type="checkbox"
                onChange={(e) =>
                  handleMultiFilter(e, "00-03", durationFilter, setDurationFilter)
                }
                checked={durationFilter.includes("00-03")}
              />
              00 - 03 Hours
            </label>

            <label>
              <input
                type="checkbox"
                onChange={(e) =>
                  handleMultiFilter(e, "03-06", durationFilter, setDurationFilter)
                }
                checked={durationFilter.includes("03-06")}
              />
              03 - 06 Hours
            </label>

            <label>
              <input
                type="checkbox"
                onChange={(e) =>
                  handleMultiFilter(e, "06+", durationFilter, setDurationFilter)
                }
                checked={durationFilter.includes("06+")}
              />
              Above 06 Hours
            </label>
          </div>

          {/* Departure Time */}
          <div className="filter-section">
            <h4>Departure Time</h4>

            <label>
              <input
                type="checkbox"
                onChange={(e) =>
                  handleMultiFilter(e, "MORNING", departureTimeFilter, setDepartureTimeFilter)
                }
                checked={departureTimeFilter.includes("MORNING")}
              />
              06AM - 12PM
            </label>

            <label>
              <input
                type="checkbox"
                onChange={(e) =>
                  handleMultiFilter(e, "AFTERNOON", departureTimeFilter, setDepartureTimeFilter)
                }
                checked={departureTimeFilter.includes("AFTERNOON")}
              />
              12PM - 06PM
            </label>

            <label>
              <input
                type="checkbox"
                onChange={(e) =>
                  handleMultiFilter(e, "NIGHT", departureTimeFilter, setDepartureTimeFilter)
                }
                checked={departureTimeFilter.includes("NIGHT")}
              />
              06PM - 06AM
            </label>
          </div>

          {/* Arrival Time */}
          <div className="filter-section">
            <h4>Arrival Time</h4>

            <label>
              <input
                type="checkbox"
                onChange={(e) =>
                  handleMultiFilter(e, "MORNING", arrivalTimeFilter, setArrivalTimeFilter)
                }
                checked={arrivalTimeFilter.includes("MORNING")}
              />
              06AM - 12PM
            </label>

            <label>
              <input
                type="checkbox"
                onChange={(e) =>
                  handleMultiFilter(e, "AFTERNOON", arrivalTimeFilter, setArrivalTimeFilter)
                }
                checked={arrivalTimeFilter.includes("AFTERNOON")}
              />
              12PM - 06PM
            </label>

            <label>
              <input
                type="checkbox"
                onChange={(e) =>
                  handleMultiFilter(e, "NIGHT", arrivalTimeFilter, setArrivalTimeFilter)
                }
                checked={arrivalTimeFilter.includes("NIGHT")}
              />
              06PM - 06AM
            </label>
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="right-content">
          <div className="table-header">
            <div>Airline</div>

            <div onClick={() => handleSort("departure")} className="sortable">
              Depart {sortArrows.departure === "asc" ? "↑" : "↓"}
            </div>

            <div onClick={() => handleSort("duration")} className="sortable">
              Duration {sortArrows.duration === "asc" ? "↑" : "↓"}
            </div>

            <div onClick={() => handleSort("arrival")} className="sortable">
              Arrival {sortArrows.arrival === "asc" ? "↑" : "↓"}
            </div>

            <div onClick={() => handleSort("price")} className="sortable">
              Price {sortArrows.price === "asc" ? "↑" : "↓"}
            </div>




          </div>

          {sortedFlights.length === 0 ? (
            <div className="no-flights">No flights found</div>
          ) : (
            sortedFlights.map((flight, index) => (
              <React.Fragment key={index}>

                <div className="flight-card">

                  {/* AIRLINE */}
                  <div className="airline-col">
                    <img
                      src={airlineLogos[flight.airline] || "/logos/default.png"}
                      alt={flight.airline}
                      className="airline-logo"
                    />
                    <div>
                      <div className="airline-name">{flight.airline}</div>
                      <div className="flight-number">{flight.flightNumber} </div>

                    </div>


                  </div>


                  {/* DEPARTURE */}
                  <div>
                    <div className="time">
                      {new Date(flight.departure).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                    <div className="city">{flight.from}</div>
                    <div className="date">
                      {new Date(flight.departure).toLocaleDateString()}
                    </div>
                  </div>

                  {/* DURATION */}
                  <div className="duration-col">
                    <div className="duration-time">
                      {calculateDuration(flight.departure, flight.arrival)}
                    </div>
                    <div className="line-wrapper">
                      <span className="dot"></span>
                      <span className="line"></span>
                      <FaPlane className="plane-icon" />
                      <span className="line"></span>
                      <span className="dot"></span>
                    </div>
                    <div className="stops">
                      {flight.stops === 0 ? "Non Stop" : `${flight.stops} Stop`}
                    </div>
                  </div>

                  {/* ARRIVAL */}
                  <div>
                    <div className="time">
                      {new Date(flight.arrival).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                    <div className="city">{flight.to}</div>
                    <div className="date">
                      {new Date(flight.arrival).toLocaleDateString()}
                    </div>
                  </div>

                  {/* PRICE */}
                  <div className="price-col">
                    <div className="price">
                      {flight.currency} {flight.price}
                    </div>
                    <div className="refund-tag">
                      {flight.refundable ? "Refundable" : "Non Refundable"}
                    </div>
                    <button className="book-btn" onClick={() => {
                      setBookingLoading(true);

                      setTimeout(() => {
                        navigate("/review-booking", {
                          state: { flight: flight }
                        });
                      }, 1200);
                    }}
                    >BOOK</button>
                  </div>

                  {/*  BOTTOM ROW */}
                  <div className="card-bottom-row">
                    <button
                      className="details-btn-left"
                      onClick={() =>
                        setExpandedFlight(expandedFlight === index ? null : index)
                      }
                    >
                      {expandedFlight === index ? "Hide Details" : "View Details"}
                    </button>
                  </div>

                </div>

                {/* EXPANDED SECTION MOVED INSIDE MAP */}
                {expandedFlight === index && (
                  <div className="expanded-section">

                    {/* Tabs */}
                    <div className="tabs">
                      <button
                        className={activeTab === "itinerary" ? "active-tab" : ""}
                        onClick={() => setActiveTab("itinerary")}
                      >
                        Itinerary
                      </button>

                      <button
                        className={activeTab === "fare" ? "active-tab" : ""}
                        onClick={() => setActiveTab("fare")}
                      >
                        Fare Details
                      </button>
                    </div>
                    {/* Itinerary */}
                    {activeTab === "itinerary" &&
                      flight.itinerary?.map((seg, i) => (
                        <div key={i} className="segment-card">

                          {/* Top Row */}
                          <div className="segment-top">

                            {/* Departure */}
                            <div className="segment-side left">
                              <div className="airport">
                                {seg.from?.name} ({seg.from?.code})
                              </div>

                              <div className="time">
                                {new Date(seg.departure).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </div>
                              <div className="date">
                                {new Date(seg.departure).toLocaleDateString()}
                              </div>
                              <div className="terminal">
                                Terminal {seg.terminal?.origin || "N/A"}
                              </div>

                            </div>

                            {/* Duration Center */}
                            <div className="segment-center">
                              <div className="duration">{seg.duration}</div>
                              <div className="duration-line">
                                <span className="dot"></span>
                                <span className="short-line"></span>
                                <span className="dot"></span>
                              </div>
                            </div>

                            {/* Arrival */}
                            <div className="segment-side right">
                              <div className="airport">
                                {seg.to?.name} ({seg.to?.code})
                              </div>

                              <div className="time">
                                {new Date(seg.arrival).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </div>
                              <div className="date">
                                {new Date(seg.arrival).toLocaleDateString()}
                              </div>
                              <div className="terminal">
                                Terminal {seg.terminal?.destination || "N/A"}
                              </div>

                            </div>

                          </div>

                          {/* Bottom Details */}
                          <div className="segment-bottom">
                            Cabin: {seg.cabinBaggage} &nbsp; | &nbsp;
                            Check-in: {seg.checkinBaggage}
                          </div>

                          {/* Layover */}
                          {i < flight.itinerary.length - 1 && flight.layovers?.[i] && (
                            <div className="layover-box">
                              Layover at {flight.layovers[i].location} • {flight.layovers[i].duration}
                            </div>
                          )}
                        </div>
                      ))}


                    {/* FARE TAB */}
                    {/* Fare Details */}
                    {activeTab === "fare" && (
                      <div className="fare-wrapper">
                        <table className="fare-table">
                          <thead>
                            <tr>
                              <th>Pax Type</th>
                              <th>Base Fare (₹)</th>
                              <th>Tax (₹)</th>
                              <th>Total Per Pax (₹)</th>
                              <th>No Of Pax</th>
                              <th>Total (₹)</th>
                            </tr>
                          </thead>
                          <tbody>
                            {flight.fareDetails?.map((f, idx) => (
                              <tr key={idx}>
                                <td>{f.paxType}</td>
                                <td>{f.baseFare}</td>
                                <td>{f.tax}</td>
                                <td>{f.totalPerPax}</td>
                                <td>{f.noOfPax}</td>
                                <td>{f.total}</td>
                              </tr>
                            ))}
                          </tbody>
                          <tfoot>
                            <tr>
                              <td>Total</td>
                              <td>{flight.fareDetails?.reduce((sum, f) => sum + f.baseFare, 0)}</td>
                              <td>{flight.fareDetails?.reduce((sum, f) => sum + f.tax, 0)}</td>
                              <td>{flight.fareDetails?.reduce((sum, f) => sum + f.totalPerPax, 0)}</td>
                              <td>{flight.fareDetails?.reduce((sum, f) => sum + f.noOfPax, 0)}</td>
                              <td>{flight.fareDetails?.reduce((sum, f) => sum + f.total, 0)}</td>
                            </tr>
                          </tfoot>
                        </table>
                      </div>
                    )}

                  </div>
                )}

              </React.Fragment>
            ))

          )}
        </div>
      </div>

    </div>

  );
};

export default ResultsPage;
