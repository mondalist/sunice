// SUN ICE — sample store locator data
// Replace with live VIP API feed. Schema:
// { id, name, address, city, state, zip, lat, lng, type, phone, hours, flavors[] }

window.SUN_ICE_STORES = [
  // MIAMI / SOUTH FLORIDA
  { id: "mia-01", name: "Walgreens · South Beach", address: "1845 Alton Rd", city: "Miami Beach", state: "FL", zip: "33139", lat: 25.7889, lng: -80.1421, type: "c-store", phone: "(305) 531-8868", hours: "24 hrs", flavors: ["watermelon","orange","mango","blue","cherry","pink","grape","apple"] },
  { id: "mia-02", name: "Publix Sabal Chase", address: "13550 SW 120th St", city: "Miami", state: "FL", zip: "33186", lat: 25.6592, lng: -80.4111, type: "grocery", phone: "(305) 252-2700", hours: "7am–10pm", flavors: ["watermelon","orange","mango","cherry","apple","blue"] },
  { id: "mia-03", name: "Total Wine & More", address: "2295 NE 123rd St", city: "North Miami", state: "FL", zip: "33181", lat: 25.8869, lng: -80.1611, type: "liquor", phone: "(305) 893-1188", hours: "9am–10pm", flavors: ["watermelon","orange","mango","blue","cherry","pink","grape","apple"] },
  { id: "mia-04", name: "Shell · Lincoln Rd", address: "1101 5th St", city: "Miami Beach", state: "FL", zip: "33139", lat: 25.7745, lng: -80.1395, type: "gas", phone: "(305) 532-0211", hours: "24 hrs", flavors: ["watermelon","orange","blue","pink"] },
  { id: "mia-05", name: "Wynwood Beer Co", address: "565 NW 24th St", city: "Miami", state: "FL", zip: "33127", lat: 25.7989, lng: -80.1989, type: "liquor", phone: "(305) 967-8334", hours: "11am–11pm", flavors: ["watermelon","mango","grape","apple","blue"] },
  { id: "mia-06", name: "Hard Rock Stadium · Concourse C", address: "347 Don Shula Dr", city: "Miami Gardens", state: "FL", zip: "33056", lat: 25.9580, lng: -80.2389, type: "venue", phone: "Event days only", hours: "Event days", flavors: ["watermelon","orange","cherry"] },
  { id: "mia-07", name: "7-Eleven · Coral Gables", address: "2400 Ponce de Leon Blvd", city: "Coral Gables", state: "FL", zip: "33134", lat: 25.7517, lng: -80.2587, type: "c-store", phone: "(305) 444-2244", hours: "24 hrs", flavors: ["watermelon","mango","cherry","grape"] },

  // LOS ANGELES
  { id: "la-01", name: "Ralphs · West Hollywood", address: "9040 Beverly Blvd", city: "West Hollywood", state: "CA", zip: "90048", lat: 34.0750, lng: -118.3866, type: "grocery", phone: "(310) 278-9525", hours: "6am–1am", flavors: ["watermelon","orange","mango","cherry","apple","blue","pink"] },
  { id: "la-02", name: "BevMo! · Hollywood", address: "7100 Santa Monica Blvd", city: "Los Angeles", state: "CA", zip: "90046", lat: 34.0905, lng: -118.3473, type: "liquor", phone: "(323) 525-1928", hours: "9am–10pm", flavors: ["watermelon","orange","mango","blue","cherry","pink","grape","apple"] },
  { id: "la-03", name: "76 · Sunset & Vine", address: "1500 N Vine St", city: "Los Angeles", state: "CA", zip: "90028", lat: 34.0987, lng: -118.3268, type: "gas", phone: "(323) 463-1010", hours: "24 hrs", flavors: ["watermelon","orange","blue"] },
  { id: "la-04", name: "Erewhon · Venice", address: "585 Venice Blvd", city: "Venice", state: "CA", zip: "90291", lat: 33.9908, lng: -118.4644, type: "grocery", phone: "(310) 821-3500", hours: "7am–10pm", flavors: ["mango","apple","pink","grape"] },
  { id: "la-05", name: "Crypto.com Arena · Concourse 100", address: "1111 S Figueroa St", city: "Los Angeles", state: "CA", zip: "90015", lat: 34.0430, lng: -118.2673, type: "venue", phone: "Event days only", hours: "Event days", flavors: ["watermelon","orange","blue","cherry"] },
  { id: "la-06", name: "Liquor Locker", address: "1738 N Vine St", city: "Los Angeles", state: "CA", zip: "90028", lat: 34.1006, lng: -118.3268, type: "liquor", phone: "(323) 460-4488", hours: "10am–2am", flavors: ["watermelon","orange","mango","blue","cherry","pink","grape","apple"] },
  { id: "la-07", name: "Circle K · Echo Park", address: "1801 W Sunset Blvd", city: "Los Angeles", state: "CA", zip: "90026", lat: 34.0775, lng: -118.2654, type: "c-store", phone: "(213) 481-1700", hours: "24 hrs", flavors: ["watermelon","mango","cherry","grape"] },

  // NEW YORK
  { id: "nyc-01", name: "Astor Wines & Spirits", address: "399 Lafayette St", city: "New York", state: "NY", zip: "10003", lat: 40.7280, lng: -73.9928, type: "liquor", phone: "(212) 674-7500", hours: "10am–9pm", flavors: ["watermelon","orange","mango","blue","cherry","pink","grape","apple"] },
  { id: "nyc-02", name: "Whole Foods · Bowery", address: "95 E Houston St", city: "New York", state: "NY", zip: "10002", lat: 40.7228, lng: -73.9924, type: "grocery", phone: "(212) 420-1320", hours: "8am–11pm", flavors: ["watermelon","orange","mango","cherry","apple"] },
  { id: "nyc-03", name: "Mobil · Williamsburg", address: "395 Metropolitan Ave", city: "Brooklyn", state: "NY", zip: "11211", lat: 40.7148, lng: -73.9608, type: "gas", phone: "(718) 388-8181", hours: "24 hrs", flavors: ["watermelon","orange","blue"] },
  { id: "nyc-04", name: "Citi Field · Section 119", address: "41 Seaver Way", city: "Flushing", state: "NY", zip: "11368", lat: 40.7571, lng: -73.8458, type: "venue", phone: "Event days only", hours: "Event days", flavors: ["watermelon","orange","cherry","blue"] },
  { id: "nyc-05", name: "Duane Reade · Times Square", address: "1471 Broadway", city: "New York", state: "NY", zip: "10036", lat: 40.7549, lng: -73.9870, type: "c-store", phone: "(212) 391-7064", hours: "24 hrs", flavors: ["watermelon","orange","blue","pink"] },
  { id: "nyc-06", name: "Park Avenue Liquor Shop", address: "292 Madison Ave", city: "New York", state: "NY", zip: "10017", lat: 40.7494, lng: -73.9799, type: "liquor", phone: "(212) 685-2442", hours: "10am–8pm", flavors: ["watermelon","mango","cherry","grape","apple"] },

  // HOUSTON / TX
  { id: "hou-01", name: "Buc-ee's · Katy", address: "27106 Katy Fwy", city: "Katy", state: "TX", zip: "77494", lat: 29.7777, lng: -95.8316, type: "gas", phone: "(979) 238-6390", hours: "24 hrs", flavors: ["watermelon","orange","mango","blue","cherry","pink","grape","apple"] },
  { id: "hou-02", name: "Spec's Wines & Spirits", address: "2410 Smith St", city: "Houston", state: "TX", zip: "77006", lat: 29.7536, lng: -95.3789, type: "liquor", phone: "(713) 526-8787", hours: "10am–9pm", flavors: ["watermelon","orange","mango","blue","cherry","pink","grape","apple"] },
  { id: "hou-03", name: "H-E-B · Montrose", address: "1701 W Alabama St", city: "Houston", state: "TX", zip: "77098", lat: 29.7402, lng: -95.4047, type: "grocery", phone: "(713) 529-2511", hours: "6am–11pm", flavors: ["watermelon","orange","mango","cherry","apple"] },
  { id: "hou-04", name: "Shell · Midtown", address: "2718 Travis St", city: "Houston", state: "TX", zip: "77006", lat: 29.7405, lng: -95.3811, type: "gas", phone: "(713) 524-0019", hours: "24 hrs", flavors: ["watermelon","orange","blue","cherry"] },
  { id: "hou-05", name: "NRG Stadium · Plaza 6", address: "1 NRG Pkwy", city: "Houston", state: "TX", zip: "77054", lat: 29.6847, lng: -95.4107, type: "venue", phone: "Event days only", hours: "Event days", flavors: ["watermelon","orange","cherry"] },

  // ATLANTA
  { id: "atl-01", name: "Tower Beer Wine Spirits", address: "2161 Piedmont Rd NE", city: "Atlanta", state: "GA", zip: "30324", lat: 33.8074, lng: -84.3691, type: "liquor", phone: "(404) 881-0902", hours: "9am–11pm", flavors: ["watermelon","orange","mango","blue","cherry","pink","grape","apple"] },
  { id: "atl-02", name: "Publix · Buckhead", address: "2625 Piedmont Rd NE", city: "Atlanta", state: "GA", zip: "30324", lat: 33.8254, lng: -84.3722, type: "grocery", phone: "(404) 869-0815", hours: "7am–10pm", flavors: ["watermelon","orange","mango","cherry","apple"] },
  { id: "atl-03", name: "QuikTrip · Midtown", address: "1144 W Peachtree St NW", city: "Atlanta", state: "GA", zip: "30309", lat: 33.7838, lng: -84.3866, type: "gas", phone: "(404) 873-2333", hours: "24 hrs", flavors: ["watermelon","orange","blue","pink"] },
  { id: "atl-04", name: "Mercedes-Benz Stadium · Sec 117", address: "1 AMB Dr NW", city: "Atlanta", state: "GA", zip: "30313", lat: 33.7553, lng: -84.4006, type: "venue", phone: "Event days only", hours: "Event days", flavors: ["watermelon","orange","cherry","blue"] },

  // CHICAGO
  { id: "chi-01", name: "Binny's Beverage Depot", address: "1132 S Jefferson St", city: "Chicago", state: "IL", zip: "60607", lat: 41.8669, lng: -87.6420, type: "liquor", phone: "(312) 768-4400", hours: "9am–10pm", flavors: ["watermelon","orange","mango","blue","cherry","pink","grape","apple"] },
  { id: "chi-02", name: "Jewel-Osco · Lincoln Park", address: "1210 N Clark St", city: "Chicago", state: "IL", zip: "60610", lat: 41.9039, lng: -87.6315, type: "grocery", phone: "(312) 944-6950", hours: "5am–12am", flavors: ["watermelon","orange","mango","cherry","apple"] },
  { id: "chi-03", name: "BP · West Loop", address: "1112 W Madison St", city: "Chicago", state: "IL", zip: "60607", lat: 41.8819, lng: -87.6553, type: "gas", phone: "(312) 666-2200", hours: "24 hrs", flavors: ["watermelon","orange","blue"] },
];

// Centroid lookup for fake ZIP / city search.
window.SUN_ICE_CENTROIDS = {
  // ZIP first three digits → center
  "331": { lat: 25.7889, lng: -80.1421, label: "Miami, FL" },
  "330": { lat: 26.1224, lng: -80.1373, label: "Fort Lauderdale, FL" },
  "900": { lat: 34.0522, lng: -118.2437, label: "Los Angeles, CA" },
  "902": { lat: 34.0750, lng: -118.3866, label: "West Hollywood, CA" },
  "100": { lat: 40.7549, lng: -73.9870, label: "Manhattan, NY" },
  "112": { lat: 40.7148, lng: -73.9608, label: "Brooklyn, NY" },
  "770": { lat: 29.7536, lng: -95.3789, label: "Houston, TX" },
  "774": { lat: 29.7777, lng: -95.8316, label: "Katy, TX" },
  "303": { lat: 33.7838, lng: -84.3866, label: "Atlanta, GA" },
  "606": { lat: 41.8819, lng: -87.6553, label: "Chicago, IL" },
};

window.SUN_ICE_CITIES = {
  "miami":         { lat: 25.7889, lng: -80.1421, label: "Miami, FL" },
  "miami beach":   { lat: 25.7889, lng: -80.1421, label: "Miami Beach, FL" },
  "fort lauderdale":{lat: 26.1224, lng: -80.1373, label: "Fort Lauderdale, FL" },
  "los angeles":   { lat: 34.0522, lng: -118.2437, label: "Los Angeles, CA" },
  "la":            { lat: 34.0522, lng: -118.2437, label: "Los Angeles, CA" },
  "hollywood":     { lat: 34.0987, lng: -118.3268, label: "Hollywood, CA" },
  "venice":        { lat: 33.9908, lng: -118.4644, label: "Venice, CA" },
  "new york":      { lat: 40.7549, lng: -73.9870, label: "New York, NY" },
  "nyc":           { lat: 40.7549, lng: -73.9870, label: "New York, NY" },
  "manhattan":     { lat: 40.7549, lng: -73.9870, label: "Manhattan, NY" },
  "brooklyn":      { lat: 40.7148, lng: -73.9608, label: "Brooklyn, NY" },
  "houston":       { lat: 29.7536, lng: -95.3789, label: "Houston, TX" },
  "katy":          { lat: 29.7777, lng: -95.8316, label: "Katy, TX" },
  "atlanta":       { lat: 33.7838, lng: -84.3866, label: "Atlanta, GA" },
  "chicago":       { lat: 41.8819, lng: -87.6553, label: "Chicago, IL" },
};

// State-level centroids — used when the user clicks a state quick-pill or types "FL"/"florida".
window.SUN_ICE_STATES = {
  "fl": { lat: 27.9944, lng: -81.7603, label: "Florida" },
  "florida": { lat: 27.9944, lng: -81.7603, label: "Florida" },
  "ca": { lat: 36.7783, lng: -119.4179, label: "California" },
  "california": { lat: 36.7783, lng: -119.4179, label: "California" },
  "ny": { lat: 42.9538, lng: -75.5268, label: "New York" },
  "new york state": { lat: 42.9538, lng: -75.5268, label: "New York" },
  "tx": { lat: 31.0545, lng: -97.5635, label: "Texas" },
  "texas": { lat: 31.0545, lng: -97.5635, label: "Texas" },
  "ga": { lat: 32.6781, lng: -83.2229, label: "Georgia" },
  "georgia": { lat: 32.6781, lng: -83.2229, label: "Georgia" },
  "il": { lat: 40.3495, lng: -88.9861, label: "Illinois" },
  "illinois": { lat: 40.3495, lng: -88.9861, label: "Illinois" },
};

window.SUN_ICE_FLAVOR_META = {
  watermelon: { name: "Watermelon Punch", color: "#EF4123" },
  orange:     { name: "Orange Club",      color: "#F7941D" },
  mango:      { name: "Tropical Mango",   color: "#F7941D" },
  cherry:     { name: "Sour Cherry Blast",color: "#D2232A" },
  pink:       { name: "Pink Lemonade",    color: "#F5A6C8" },
  grape:      { name: "Grape Splash",     color: "#B976B2" },
  blue:       { name: "Blue Razz",        color: "#53B7E8" },
  apple:      { name: "Green Apple Rush", color: "#8DC63F" },
};

window.SUN_ICE_TYPE_META = {
  gas:     { label: "Gas Station", icon: "fuel" },
  grocery: { label: "Grocery",     icon: "shopping-cart" },
  liquor:  { label: "Liquor Store",icon: "wine" },
  "c-store":{label: "Convenience", icon: "store" },
  venue:   { label: "Event Venue", icon: "music" },
};
