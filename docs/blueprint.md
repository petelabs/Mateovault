# **App Name**: WeatherWise

## Core Features:

- City Search: Input field to search for a city; enable users to find weather information for a particular city.
- Geolocation: Automatically detect user's location upon page load via browser geolocation API; use this as a default to show local weather conditions. Users will be asked for location permission. Will fallback to city search when location is not available.
- Current Conditions: Display current weather conditions prominently: temperature, 'feels like' temperature, weather icon/condition text, humidity, wind speed, sunrise/sunset times.
- Hourly Forecast: Display hourly weather forecast for the next 24 hours using scrollable cards. Key details in each card: time, temperature, weather icon.
- 7-Day Forecast: Display the 7-day weather forecast using a grid or list format. Display day name, weather icon, high/low temperatures for each day.
- Units Toggle: Toggle button to switch between Celsius and Fahrenheit.
- Dark Mode Toggle: Dark mode feature which auto-detects user's system preferences and adjust UI accordingly.
- PWA Functionality: Manifest file and service worker implementation, allowing the application to be installed on devices and function offline, showing the last available weather data.
- Ad Placement: Setup Ad placeholders: space for banner ads and/or full-screen interstitial ads.

## Style Guidelines:

- Primary color: Hues of blue (#29ABE2) reminiscent of clear skies to evoke a sense of calmness and clarity. Converted to RGB: (41, 171, 226).
- Background color: A very light blue (#E0F7FA) for a clean, airy feel, consistent with the overall weather theme. Converted to RGB: (224, 247, 250).
- Accent color: A vibrant yellow (#FFC107), analogous to blue, for highlighting interactive elements. Converted to RGB: (255, 193, 7).
- Font pairing: 'Inter' for body text and 'Space Grotesk' for headlines. Both are sans-serif. The pairing creates a balance between readability and modern aesthetics.
- Utilize weather icons from OpenWeatherMap (or similar) that match the current and forecasted conditions; icons should be simple and easily understandable.
- Mobile-first, responsive design ensuring that the weather information is easily accessible and glanceable on any device.
- Subtle transitions when loading weather data, or when switching between Celsius and Fahrenheit, enhance the user experience.