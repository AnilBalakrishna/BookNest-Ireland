# BookNest Ireland

A hybrid mobile marketplace for pre-loved books in Ireland, built with Apache Cordova, HTML5, CSS3, JavaScript and Bootstrap 5.

Built for the *Web and Mobile Technologies* module (MSc Information Systems, Dublin Business School).

## Features
- **Browse and search** listings with filters for genre, condition, location and price range
- **Sell a book** with a listing form and photo capture through the device camera (`cordova-plugin-camera`)
- **Edit and manage** your own listings
- **Book details** page with seller information
- **Find Us map** using Leaflet and OpenStreetMap, with geolocation (`cordova-plugin-geolocation`)
- **Client-side persistence** with `localStorage`, so no backend is required
- Responsive, mobile-first layout using Bootstrap 5.1.3

## Tech stack
Apache Cordova (Android and browser platforms) · HTML5 · CSS3 · JavaScript (ES6) · Bootstrap 5 · Leaflet · OpenStreetMap

## Project structure
```
www/
  index.html, browse.html, sell.html, edit.html, details.html, map.html
  css/   stylesheets
  js/    page logic and storage.js (localStorage data layer)
  img/   SVG assets
config.xml, package.json   Cordova configuration
```

## Run it
```bash
npm install
npx cordova platform add browser
npx cordova run browser
```
For Android, add the `android` platform and run `npx cordova run android` with the Android SDK installed.

## Notes
Student project. All listings are sample data stored in the browser; there is no real marketplace or backend.
