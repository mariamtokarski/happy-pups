// Happy Pups — client roster (order matches the "Current" mockup).
//
// PLACEHOLDERS: replace `last4` with each owner's real last four digits and
// drop photos into images/dogs/ using the filenames below (JPG, ~1200px wide).
// Optional `focus: ["center 30%"]` per photo nudges the crop (CSS object-position).
// Full phone numbers must NEVER live in this file — in production they stay
// in the backend (Supabase) and the browser only ever sees the last four.

window.HP_BASE_RATES = [
  { service: "Walk · 30 min", detail: "+$10 each additional pup", price: 35 },
  { service: "Walk · 1 hour", detail: "+$20 each additional pup", price: 55 },
  { service: "Daycare", detail: "7am–7pm · late pickup $20/hr", price: 100 },
  { service: "House sitting", detail: "per night", price: 150 },
  { service: "Boarding", detail: "per night", price: 150 },
  // Set a number here once you've decided grooming pricing; null shows "Ask".
  { service: "Grooming", detail: "bath, brush & nail trim", price: null },
];

window.HP_SERVICES = [
  { name: "Daily walks", detail: "30 min or 1 hour, solo or with friends" },
  { name: "Daycare", detail: "7am–7pm of play, walks and naps" },
  { name: "In-home pet sitting", detail: "Overnights at your place" },
  { name: "Overnight boarding", detail: "3–5 hours of daily exercise" },
  { name: "Grooming", detail: "Bath, brush and nail trim" },
];

window.HP_CLIENTS = [
  {
    id: "luna",
    dogs: ["Luna"],
    photo: "images/dogs/luna.jpg",
    focus: ["30% 35%"], // keeps her face in frame
    owners: [
      { id: "luna-1", label: "Owner 1", last4: "0001" },
      { id: "luna-2", label: "Owner 2", last4: "0009" },
    ],
    rates: {}, // per-client overrides, e.g. { "Boarding": 140 }
  },
  {
    id: "ava",
    dogs: ["Ava"],
    photo: "images/dogs/ava.jpg?v=2",
    focus: ["center 25%"], // on the trail, looking back
    owners: [{ id: "ava-1", label: "Owner", last4: "0002" }],
    rates: {},
  },
  {
    id: "viola",
    dogs: ["Viola"],
    photo: "images/dogs/viola.jpg",
    focus: ["center 28%"], // keeps her face in frame on the wide card
    owners: [{ id: "viola-1", label: "Owner", last4: "0003" }],
    rates: {},
  },
  {
    id: "khoda-francisco",
    dogs: ["Khoda", "Frankie"],
    photo: ["images/dogs/khoda.jpg", "images/dogs/frankie.jpg"], // split cover
    focus: ["40% 62%", "center 30%"], // Khoda's face is low in the frame
    owners: [{ id: "kf-1", label: "Owner", last4: "0004" }],
    rates: {},
  },
  {
    id: "ollie-harper",
    dogs: ["Ollie", "Harper"],
    photo: ["images/dogs/ollie.jpg?v=1", "images/dogs/harper.jpg?v=1"], // split cover, cut from one photo
    focus: ["center 30%", "center 25%"],
    owners: [
      { id: "oh-1", label: "Owner 1", last4: "0006" },
      { id: "oh-2", label: "Owner 2", last4: "0007" },
    ],
    rates: {},
  },
  {
    id: "kenya-nairobi",
    dogs: ["Kenya", "Nairobi"],
    photo: "images/dogs/kenya-nairobi.jpg?v=4",
    focus: ["center 45%"],
    owners: [
      { id: "kn-1", label: "Owner 1", last4: "0008" },
      { id: "kn-2", label: "Owner 2", last4: "0010" },
    ],
    rates: {},
  },
];
