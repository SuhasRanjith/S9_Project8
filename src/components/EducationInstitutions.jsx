import React, { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import "../components/styles.css";

const EducationInstitutions = () => {
  const [city, setCity] = useState("");
  const [institutions, setInstitutions] = useState([]);
  const [error, setError] = useState("");

  const handleBtnclick = async () => {
    setError("");
    setInstitutions([]);

    try {
      // Step 1: City → Latitude & Longitude
      const geoRes = await axios.get(
        "https://geocoding-api.open-meteo.com/v1/search",
        {
          params: { 
            name: city,
            count: 1,
          },
        }
      );

      if (!geoRes.data.results || geoRes.data.results.length === 0) {
        throw new Error("City not found");
      }

      const { latitude, longitude } = geoRes.data.results[0];

      // Step 2: Fetch education institutions using Overpass API
      const overpassQuery = `
        [out:json];
        (
          node["amenity"="school"](around:10000,${latitude},${longitude});
          node["amenity"="college"](around:10000,${latitude},${longitude});
          node["amenity"="university"](around:10000,${latitude},${longitude});
        );
        out body;
      `;

      const eduRes = await axios.post(
        "https://overpass-api.de/api/interpreter",
        overpassQuery,
        {
          headers: { "Content-Type": "text/plain" },
        }
      );

      setInstitutions(eduRes.data.elements);
    } catch (err) {
      setError("Unable to fetch education institutions.");
      console.error(err);
    }
  };

  return (
    <div>
      <div className="head">
        <Link to="/">Main Page</Link>{" "}
        <Link to="/education">Education Page</Link>
        <Link to="/population">Population Page</Link>
        <Link to="/temperature">Weather Page</Link>
        <Link to="/water">Water Resources Page</Link>
        <Link to="/food">Food Page</Link>
        <h3>Education Institutions by City</h3>
      </div>

      <br />

      <input
        type="text"
        placeholder="Enter your city"
        style={{
          width: 300,
          height: 50,
          padding: 10,
          color: "blue",
          backgroundColor: "yellow",
          fontSize: 18,
        }}
        value={city}
        onChange={(e) => setCity(e.target.value)}
      />

      <br /><br />

      <button onClick={handleBtnclick}>
        Get Education Institutions
      </button>

      <br /><br />

      {error && <h3 style={{ color: "red" }}>{error}</h3>}

      {institutions.length > 0 && (
        <table border="1" cellPadding="10" cellSpacing="0">
          <thead>
            <tr>
              <th>S.No</th>
              <th>Institution Name</th>
              <th>Type</th>
              <th>Latitude</th>
              <th>Longitude</th>
            </tr>
          </thead>
          <tbody>
            {institutions.map((inst, index) => (
              <tr key={index}>
                <td>{index + 1}</td>
                <td>{inst.tags?.name || "N/A"}</td>
                <td>{inst.tags?.amenity}</td>
                <td>{inst.lat}</td>
                <td>{inst.lon}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default EducationInstitutions;
