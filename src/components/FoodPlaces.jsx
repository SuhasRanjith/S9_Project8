import React, { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import "../components/styles.css";

const FoodPlaces = () => {
  const [city, setCity] = useState("");
  const [foodPlaces, setFoodPlaces] = useState([]);
  const [error, setError] = useState("");

  const handleBtnclick = async () => {
    setError("");
    setFoodPlaces([]);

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

      // Step 2: Fetch food places using Overpass API
      const overpassQuery = `
        [out:json];
        (
          node["amenity"="restaurant"](around:10000,${latitude},${longitude});
          node["amenity"="cafe"](around:10000,${latitude},${longitude});
          node["amenity"="fast_food"](around:10000,${latitude},${longitude});
          node["amenity"="food_court"](around:10000,${latitude},${longitude});
          node["shop"="bakery"](around:10000,${latitude},${longitude});
        );
        out body;
      `;

      const foodRes = await axios.post(
        "https://overpass-api.de/api/interpreter",
        overpassQuery,
        {
          headers: { "Content-Type": "text/plain" },
        }
      );

      setFoodPlaces(foodRes.data.elements);
    } catch (err) {
      setError("Unable to fetch food places.");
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
        <h3>Food Places by City</h3>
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
        Get Food Places
      </button>

      <br /><br />

      {error && <h3 style={{ color: "red" }}>{error}</h3>}

      {foodPlaces.length > 0 && (
        <table border="1" cellPadding="10" cellSpacing="0">
          <thead>
            <tr>
              <th>S.No</th>
              <th>Name</th>
              <th>Category</th>
              <th>Latitude</th>
              <th>Longitude</th>
            </tr>
          </thead>
          <tbody>
            {foodPlaces.map((place, index) => (
              <tr key={index}>
                <td>{index + 1}</td>
                <td>{place.tags?.name || "N/A"}</td>
                <td>
                  {place.tags?.amenity ||
                   place.tags?.shop ||
                   "Food Place"}
                </td>
                <td>{place.lat}</td>
                <td>{place.lon}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default FoodPlaces;
