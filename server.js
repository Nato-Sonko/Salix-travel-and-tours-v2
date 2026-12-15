import express from "express";
import cors from "cors";
import { db } from "./config/db.js";
const app = express();


const PORT = 5100;
app.use(express.json());
app.use(cors());

app.get("/", function (request, response) {
  response.send("Welcome to Salix Travel and Tours!");
});

app.get("/about", function (request, response) {
  response.send("About Salix Travel and Tours!");
});

// Receive flight booking requests
app.post("/api/flight-requests", async function (request, response) {

    const {
        full_name,
        email,
        phone,
        departure,
        destination,
        travel_date,
        passengers,
        travel_class
    } = request.body;

    try {
        const sql = `
            INSERT INTO flight_requests
            (full_name, email, phone, departure, destination, travel_date, passengers, travel_class)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `;

        await db.query(sql, [
            full_name,
            email,
            phone,
            departure,
            destination,
            travel_date,
            passengers,
            travel_class
        ]);

        response.status(201).json({
            message: "Flight request submitted successfully!"
        });

    } catch (error) {
        console.log(error.message);

        response.status(500).json({
            message: "Could not submit flight request."
        });
    }

});

app.listen(PORT, function () {
  console.log(`Server is running on port ${PORT}`);
}); 