const express = require('express');
const app = express();
app.use(express.json());

let hospitals = [
  {
    id: "h1",
    name: "City General Hospital",
    city: "Nagpur",
    beds: 51,
    icu: 11,
    doctors: 11,
    nurses: 19,
    ventilators: 6,
    orRooms: 3,
    rating: 4.2
  },
  {
    id: "h2",
    name: "Care Hospital",
    city: "Nagpur",
    beds: 20,
    icu: 5,
    doctors: 6,
    nurses: 10,
    ventilators: 2,
    orRooms: 1,
    rating: 3.8
  },
  {
    id: "h3",
    name: "LifeCare Hospital",
    city: "Nagpur",
    beds: 10,
    icu: 2,
    doctors: 4,
    nurses: 8,
    ventilators: 1,
    orRooms: 1,
    rating: 4.5
  }
];

// get by city
app.get('/hospitals', (req, res) => {
  const city = req.query.city;
  const result = hospitals.filter(h => h.city === city);
  res.json(result);
});

app.listen(3000, () => console.log("Server running"));