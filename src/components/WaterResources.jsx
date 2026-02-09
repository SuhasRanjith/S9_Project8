import React, { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import "../components/styles.css";

const WaterResources = () => {
  const [city, setCity] = useState("");
  const [waterData, setWaterData] = useState([]);
  const [error, setError] = useState("");

  const handleBtnclick = async () => {
    setError("");
    setWaterData([]);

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

      // Step 2: Fetch water resources using Overpass API
      const overpassQuery = `
        [out:json];
        (
          node["natural"="water"](around:15000,${latitude},${longitude});
          way["waterway"="river"](around:15000,${latitude},${longitude});
          way["natural"="water"](around:15000,${latitude},${longitude});
        );
        out center;
      `;

      const waterRes = await axios.post(
        "https://overpass-api.de/api/interpreter",
        overpassQuery,
        {
          headers: { "Content-Type": "text/plain" },
        }
      );

      setWaterData(waterRes.data.elements);
    } catch (err) {
      setError("Unable to fetch water resources.");
      console.error(err);
    }
  };

  return (
    <div>
      <div className="head">
        <Link to="/">Main Page</Link>{" "}
        <Link to="/temperature">Weather Page</Link>
        <Link to="/population" >Population Page</Link>
        <Link to="/education">Education Page</Link>
        <Link to="/water">Water Resources Page</Link>
        <Link to="/food">Food Page</Link>
        <h3>Water Resources by City</h3>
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
        Get Water Resources
      </button>

      <br /><br />

      {error && <h3 style={{ color: "red" }}>{error}</h3>}

      {waterData.length > 0 && (
        <table border="1" cellPadding="10" cellSpacing="0">
          <thead>
            <tr>
              <th>S.No</th>
              <th>Name</th>
              <th>Type</th>
              <th>Latitude</th>
              <th>Longitude</th>
            </tr>
          </thead>
          <tbody>
            {waterData.map((item, index) => (
              <tr key={index}>
                <td>{index + 1}</td>
                <td>{item.tags?.name || "N/A"}</td>
                <td>
                  {item.tags?.waterway ||
                   item.tags?.natural ||
                   "Water Body"}
                </td>
                <td>{item.lat || item.center?.lat}</td>
                <td>{item.lon || item.center?.lon}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default WaterResources;
