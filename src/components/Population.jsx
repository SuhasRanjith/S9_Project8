import React, { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import "../components/styles.css";

const Population = () => {
  const [city, setCity] = useState("");
  const [population, setPopulation] = useState(null);
  const [error, setError] = useState("");

  const handleBtnclick = () => {
    setError("");
    setPopulation(null);

    axios
      .get("https://geocoding-api.open-meteo.com/v1/search", {
        params: {
          name: city,
          count: 1,
        },
      })
      .then((res) => {
        if (!res.data.results || res.data.results.length === 0) {
          throw new Error("City not found");
        }

        const { population } = res.data.results[0];
        setPopulation(population);
      })
      .catch((err) => {
        setError("Unable to fetch population. Try again.");
        console.error(err);
      });
  };

  return (
    <div>
      <div className="head">
        <Link to="/">Main Page</Link>{" "}
        <Link to="/population">Population Page</Link>
        <Link to="/temperature">Weather Page</Link>
        <Link to="/education">Education Page</Link>
        <Link to="/water">Water Resources Page</Link>
        <Link to="/food">Food Page</Link>
        <h3>Welcome to API access via Axios - Population Page!</h3>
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

      <button onClick={handleBtnclick}>Check Population</button>

      <br /><br />

      {population && (
        <h1>
          Population of {city} is {population.toLocaleString()}
        </h1>
      )}

      {error && <h2 style={{ color: "red" }}>{error}</h2>}
    </div>
  );
};

export default Population;
