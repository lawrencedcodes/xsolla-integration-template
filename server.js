require("dotenv").config();
const express = require("express");
const app = express();
const PORT = process.env.PORT || 3000;

// Xsolla Publisher Credentials (Stored securely in .env)
const MERCHANT_ID = process.env.XSOLLA_MERCHANT_ID;
const PROJECT_ID = process.env.XSOLLA_PROJECT_ID;
const API_KEY = process.env.XSOLLA_API_KEY;

// Middleware to parse incoming JSON payloads from the game client
app.use(express.json());

/**
 * LIGHTHOUSE ENDPOINT 1: Secure Payment Token Generation
 * The game client calls this when a player clicks "Open Store".
 * We securely call the Xsolla Merchant API to generate a Pay Station token.
 */
app.get("/", (req, res) => {
  res
    .status(200)
    .send(
      "<h1>✅ Xsolla Lighthouse Server is LIVE</h1><p>Listening for game client traffic...</p>",
    );
});
app.post("/api/payments/token", async (req, res) => {
  console.log("=== DIAGNOSTICS ===");
  console.log("MERCHANT_ID:", MERCHANT_ID);
  console.log("PROJECT_ID:", PROJECT_ID);
  console.log(
    "URL:",
    `https://api.xsolla.com/merchant/v2/merchants/${MERCHANT_ID}/token`,
  );
  console.log("===================");
  try {
    const { playerId, userEmail } = req.body;

    // Xsolla requires Basic Auth using MerchantID : API_Key
    const authHeader = Buffer.from(`${MERCHANT_ID}:${API_KEY}`).toString(
      "base64",
    );

    // Hitting the official Xsolla Base API for token generation
    const xsollaResponse = await fetch(
      `https://api.xsolla.com/merchant/v2/merchants/${MERCHANT_ID}/token`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Basic ${authHeader}`,
        },
        body: JSON.stringify({
          user: {
            id: { value: playerId },
            email: { value: userEmail },
          },
          settings: {
            project_id: parseInt(PROJECT_ID),
            mode: "sandbox", // Use "real" for production
            ui: { theme: "default_dark" }, // Customizing the Pay Station UI
          },
        }),
      },
    );

    // 1. Read the raw response as text first so Node doesn't crash on empty/HTML responses
    const rawText = await xsollaResponse.text();
    console.log("🔥 XSOLLA RAW RESPONSE:", rawText);

    // 2. Safely try to parse it into JSON
    let data;
    try {
      data = JSON.parse(rawText);
    } catch (parseError) {
      console.error("Could not parse Xsolla response as JSON.");
      data = { rawText: rawText };
    }

    if (!xsollaResponse.ok) {
      console.error("Xsolla API Error:", data);
      return res
        .status(400)
        .json({ error: "Failed to generate Xsolla token", details: data });
    }

    // Return the secure token back to the Unity/Unreal game client
    res.status(200).json({
      message:
        "Success. Pass this token to the Xsolla SDK to open the Web Shop UI.",
      token: data.token,
    });
  } catch (error) {
    console.error("🔥 CRITICAL SERVER ERROR:", error);
    res.status(500).json({
      error: "Internal Server Error",
      details: error.message,
    });
  }
});

app.listen(PORT, () => {
  console.log(
    `🚀 Xsolla Lighthouse Server running on http://localhost:${PORT}`,
  );
});
