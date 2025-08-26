document.addEventListener("DOMContentLoaded", function () {
    const menuToggle = document.querySelector(".menu-toggle");
    const navLinks = document.querySelector(".nav-links");

    menuToggle.addEventListener("click", function () {
        navLinks.classList.toggle("active");
    });
});
 


document.getElementById("cropForm").addEventListener("submit", async function (event) {
    event.preventDefault();

    const soilMoisture = document.getElementById("soilMoisture").value;
    const humidity = document.getElementById("humidity").value;
    const rainfall = document.getElementById("rainfall").value;
    const cropType = document.getElementById("cropType").value;
    const resultBox = document.getElementById("result");

    try {
        const response = await fetch("http://localhost:5000/recommend", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ soilMoisture, humidity, rainfall, cropType })
        });

        const data = await response.json();
        resultBox.innerHTML = `
            <h3>Recommendation</h3>
            <p>${data.recommendation}</p>
        `;
    } catch (error) {
        resultBox.innerHTML = `
            <h3>Recommendation</h3>
            <p style="color: red;">Error fetching recommendation.</p>
        `;
    }
});

