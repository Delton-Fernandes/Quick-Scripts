# Location Weather App

A quick weather app where you enter a location and get:

- current conditions
- temperature / feels-like / humidity / wind
- a 3-day outlook

It uses the free [Open-Meteo](https://open-meteo.com/) geocoding and weather APIs (no API key required).

## Run locally

From this folder:

```bash
python3 -m http.server 8080
```

Then open:

`http://localhost:8080`

## Notes

- Type any city/town (example: `London`, `Lagos`, `Bangalore`).
- The app chooses the first geocoding match.
