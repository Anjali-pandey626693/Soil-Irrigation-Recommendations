


const express = require("express");
const cors = require("cors");
require("dotenv").config();
const axios = require("axios"); // Import axios for API calls

const apiKey = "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"
if (!apiKey) {
    console.error("❌ API Key is missing! Check your .env file.");
    process.exit(1);
}

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Endpoint for crop recommendation using Groq API
app.post("/recommend", async (req, res) => {
    const { soilMoisture, humidity, rainfall, cropType } = req.body;

    if (!soilMoisture || !humidity || !rainfall || !cropType) {
        return res.status(400).json({ error: "Missing required fields in request body." });
    }

    try {
        const prompt = `
            Given these conditions:
            - Soil Moisture: ${soilMoisture}%
            - Humidity: ${humidity}%
            - Rainfall: ${rainfall}mm
            - Crop: ${cropType}

            Provide an **irrigation strategy** with:
            - ** 30 words description of crop.
            - **which type of irrigation is needed.
            - **Only precise bullet points** (no extra words, no introduction).
            - **Each point on a new line** for easy reading.
            - **Final amount of water (in liters) needed per acre** at the end, extra by the farmers through irrigation.
            - No unnecessary explanations or analysis.
        `;

        const response = await axios.post(
            "https://api.groq.com/openai/v1/chat/completions",
            {
                model: "llama-3.3-70b-versatile",
                messages: [{ role: "user", content: prompt }],
                max_tokens: 150,
            },
            {
                headers: {
                    "Authorization": `Bearer ${apiKey}`,
                    "Content-Type": "application/json"
                }
            }
        );

        let aiResponse = response.data.choices[0]?.message?.content?.trim();
        
        if (!aiResponse) {
            return res.status(500).json({ error: "AI response is empty or invalid." });
        }

        // Ensure bullet points are properly formatted
        const formattedResponse = aiResponse
            .replace(/\n\n/g, "\n") // Remove extra blank lines
            .replace(/\n/g, "<br>"); // Convert new lines for HTML output

        res.json({ recommendation: formattedResponse });

    } catch (error) {
        console.error("Error fetching AI response:", error.response?.data || error.message);
        res.status(500).json({ error: "Failed to get recommendation." });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`✅ Server running at http://localhost:${PORT}`);
});
