import React, { useState } from "react";

import "../Styles/SearchPage.css";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function SearchPage() {
  const navigate = useNavigate();
  const [errors, setErrors] = useState({});


  // inside SearchPage.jsx
  const searchFlights = async () => {

    let newErrors = {};

    if (!source || source.trim() === "") {
      newErrors.source = "Source is required";
    }

    if (!destination || destination.trim() === "") {
      newErrors.destination = "Destination is required";
    }

    if (!departureDate) {
      newErrors.departureDate = "Departure date is required";
    }

    // If round trip
    if (tripType === "return" && !returnDate) {
      newErrors.returnDate = "Return date is required";
    }

    // If any error exists → STOP
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setErrors({});

    try {
      const response = await axios.post(
        "https://localhost:7221/api/flights/availability",
        {
          source,
          destination,
          departureDate,
          returnDate: tripType === "return" ? returnDate : null
        }
      );

      if (tripType === "oneway") {

  navigate("/results", {
    state: {
      flights: response.data,
      from: source,
      to: destination,
      departDate: departureDate
    }
  });

} else if (tripType === "return") {
      // Navigate to ReturnFlights.jsx for return flights
      navigate("/return-flights", {
        state: {
          departureFlights: response.data.departureFlights,
          returnFlights: response.data.returnFlights,
          from: source,
          to: destination,
          departDate: departureDate,
          returnDate: returnDate
        }
      });

}


    } catch (error) {
      console.error(error);
    }
  };


  // Trip type
  const [tripType, setTripType] = useState("oneway");
  // One-way / Return
  const [source, setSource] = useState("");
  const [destination, setDestination] = useState("");
  const [departureDate, setDepartureDate] = useState("");
  const [returnDate, setReturnDate] = useState("");

  // Voice
  const [recognizedText, setRecognizedText] = useState("");

  
  
  
  // 🎙 Voice Recognition
  const startVoice = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Voice recognition not supported");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.start();

    recognition.onresult = (event) => {
      const text = event.results[0][0].transcript.toLowerCase();
      setRecognizedText(text);
      extractCities(text);
      extractDates(text);
    };
  };
  //  Extract cities
  const extractCities = (text) => {
    const ignoreWords = [
      "on", "to", "from",
      "jan", "january", "feb", "february", "mar", "march",
      "apr", "april", "may", "jun", "june", "jul", "july",
      "aug", "august", "sep", "september", "oct", "october",
      "nov", "november", "dec", "december"
    ];


    const words = text
      .replace(/[.,]/g, "")
      .split(" ")
      .filter(w => isNaN(w) && !ignoreWords.includes(w));

    if (words.length >= 1) setSource(capitalize(words[0]));
    if (words.length >= 2) setDestination(capitalize(words[1]));
  };
  const extractDates = (text) => {
    const patterns = [
      /(\d{1,2})\s+(jan|january|feb|february|mar|march|apr|april|may|jun|june|jul|july|aug|august|sep|september|oct|october|nov|november|dec|december)(?:\s+(\d{4}))?/g,

      /(jan|january|feb|february|mar|march|apr|april|may|jun|june|jul|july|aug|august|sep|september|oct|october|nov|november|dec|december)\s+(\d{1,2})(?:\s+(\d{4}))?/g
    ];

    let foundDates = [];

    patterns.forEach((pattern) => {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        foundDates.push(formatDate(match));
      }
    });

    if (foundDates.length >= 1) {
      setDepartureDate(foundDates[0]);
    }

    if (tripType === "return" && foundDates.length >= 2) {
      setReturnDate(foundDates[1]);
    }
  };


  //  Format date
  const formatDate = (match) => {
    const months = {
      jan: "01", january: "01",
      feb: "02", february: "02",
      mar: "03", march: "03",
      apr: "04", april: "04",
      may: "05",
      jun: "06", june: "06",
      jul: "07", july: "07",
      aug: "08", august: "08",
      sep: "09", september: "09",
      oct: "10", october: "10",
      nov: "11", november: "11",
      dec: "12", december: "12",
    };

    let day, month, year;

    if (isNaN(match[1])) {

      month = match[1];
      day = match[2];
      year = match[3];
    } else {

      day = match[1];
      month = match[2];
      year = match[3];
    }

    if (!year) year = new Date().getFullYear();
    day = day.padStart(2, "0");

    return `${year}-${months[month.toLowerCase()]}-${day}`;
  };

  const capitalize = (word) =>
    word.charAt(0).toUpperCase() + word.slice(1);

  
  return (
    <div className="tc-page">

      <div className="tc-header">

      

        <h2 className="tc-heading">
          Domestic and International Flights
        </h2>

      </div>

      {/* SEARCH CARD */}
      <div className="tc-card">
        <div className="tc-card-title">
          ✈ Flights
        </div>

        {/* TRIP TYPE */}
        <div className="tc-trip-type">
          <label>
            <input
              type="radio"
              checked={tripType === "oneway"}
              onChange={() => setTripType("oneway")}
            />
            One way
          </label>

          <label>
            <input
              type="radio"
              checked={tripType === "return"}
              onChange={() => setTripType("return")}
            />
            Return
          </label>

        
        </div>

        {/* VOICE */}
        <button className="tc-voice-btn" onClick={startVoice}>
          🎙 Voice Search
        </button>

        <textarea
          className="tc-voice-text"
          value={recognizedText}
          placeholder="Voice input will appear here"
          readOnly
        />
        {(tripType === "oneway" || tripType === "return") && (
          <div
            className={`tc-row ${tripType === "return" ? "tc-row-4" : "tc-row-3"
              }`}
          >
            {/* SOURCE */}
            <div className="tc-input-group">
              <input
                placeholder="From"
                value={source}
                onChange={(e) => setSource(e.target.value)}
              />
              {errors.source && (
                <span className="tc-error">{errors.source}</span>
              )}
            </div>

            {/* DESTINATION */}
            <div className="tc-input-group">
              <input
                placeholder="To"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
              />
              {errors.destination && (
                <span className="tc-error">{errors.destination}</span>
              )}
            </div>

            {/* DEPARTURE DATE */}
            <div className="tc-input-group">
              <input
                type="date"
                value={departureDate}
                onChange={(e) => setDepartureDate(e.target.value)}
              />
              {errors.departureDate && (
                <span className="tc-error">{errors.departureDate}</span>
              )}
            </div>

            {/* RETURN DATE */}
            {tripType === "return" && (
              <div className="tc-input-group">
                <input
                  type="date"
                  value={returnDate}
                    min={departureDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                />
                {errors.returnDate && (
                  <span className="tc-error">{errors.returnDate}</span>
                )}
              </div>
            )}
          </div>
        )}

        <button className="tc-search-btn" onClick={searchFlights}>
          Search Flights
        </button>
      </div>
    </div>

  );


}

export default SearchPage;
