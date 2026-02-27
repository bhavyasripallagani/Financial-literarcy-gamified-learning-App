app.js
// DOM Elements
document.addEventListener('DOMContentLoaded', () => {

    // --- Gamification Logic: XP Claim ---
    const claimBtn = document.getElementById('claim-daily-btn');
    const xpDisplay = document.getElementById('xp-display');
    const xpFill = document.getElementById('xp-fill');

    let currentXp = 1450;
    const maxXp = 2000;
    let claimed = false;

    claimBtn.addEventListener('click', () => {
        if (!claimed) {
            currentXp += 50;
            animateValue(xpDisplay, currentXp - 50, currentXp, 1000);

            // Update Progress bar width
            const newPercentage = (currentXp / maxXp) * 100;
            xpFill.style.width = `${newPercentage}%`;

            // Button state
            claimBtn.textContent = "Claimed!";
            claimBtn.style.background = "rgba(0, 255, 136, 0.05)";
            claimBtn.style.color = "var(--text-secondary)";
            claimBtn.style.borderColor = "var(--border-color)";
            claimBtn.style.cursor = "default";

            // Add a little pop animation to the XP text
            xpDisplay.style.transform = "scale(1.1)";
            xpDisplay.style.color = "var(--accent-neon)";
            setTimeout(() => {
                xpDisplay.style.transform = "scale(1)";
                xpDisplay.style.color = "var(--text-primary)";
            }, 300);

            claimed = true;
        }
    });

    // Helper: Number counter animation
    function animateValue(obj, start, end, duration) {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            obj.innerHTML = Math.floor(progress * (end - start) + start).toLocaleString() + " XP";
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }

    // --- SIP Calculator Logic ---
    const sipAmount = document.getElementById('sip-amount');
    const sipRate = document.getElementById('sip-rate');
    const sipYears = document.getElementById('sip-years');
    const yearsDisplay = document.getElementById('years-display');
    const sipResult = document.getElementById('sip-result');

    function calculateSIP() {
        const p = parseFloat(sipAmount.value) || 0;
        const r = parseFloat(sipRate.value) || 0;
        const t = parseFloat(sipYears.value) || 0;

        yearsDisplay.textContent = `${t} Years`;

        // SIP Formula: M = P * ((1 + i)^n - 1) * (1 + i) / i
        // Where P = regular investment, i = monthly interest rate (r/12/100), n = total months (t*12)

        const i = r / 12 / 100;
        const n = t * 12;

        let estimatedReturn = 0;
        if (i > 0) {
            estimatedReturn = p * ((Math.pow(1 + i, n) - 1) * (1 + i)) / i;
        } else {
            estimatedReturn = p * n; // 0% interest case
        }

        // Format to currency string
        sipResult.textContent = "$" + Math.round(estimatedReturn).toLocaleString();
    }

    // Add event listeners to input fields to recalculate dynamically
    sipAmount.addEventListener('input', calculateSIP);
    sipRate.addEventListener('input', calculateSIP);
    sipYears.addEventListener('input', calculateSIP);

    // Initial calculation
    calculateSIP();

    // --- Chart.js: Portfolio Growth Simulator ---
    const ctx = document.getElementById('portfolioChart').getContext('2d');

    // Gradient definitions for chart
    const gradientLine = ctx.createLinearGradient(0, 0, 0, 400);
    gradientLine.addColorStop(0, 'rgba(0, 255, 136, 1)');
    gradientLine.addColorStop(1, 'rgba(59, 130, 246, 1)');

    const gradientFill = ctx.createLinearGradient(0, 0, 0, 400);
    gradientFill.addColorStop(0, 'rgba(0, 255, 136, 0.2)');
    gradientFill.addColorStop(1, 'rgba(0, 255, 136, 0)');

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Year 1', 'Year 3', 'Year 5', 'Year 7', 'Year 10'],
            datasets: [{
                label: 'Projected Wealth ($)',
                data: [6000, 21500, 42000, 71000, 116169], // Mock data based on SIP params initially
                borderColor: gradientLine,
                backgroundColor: gradientFill,
                borderWidth: 3,
                pointBackgroundColor: '#0f111a',
                pointBorderColor: '#00ff88',
                pointBorderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 6,
                fill: true,
                tension: 0.4 // Makes the line smooth/curved
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: '#1a1d2d',
                    titleColor: '#94a0b8',
                    bodyColor: '#00ff88',
                    borderColor: 'rgba(255,255,255,0.1)',
                    borderWidth: 1,
                    padding: 10,
                    displayColors: false,
                    callbacks: {
                        label: function (context) {
                            return '$' + context.parsed.y.toLocaleString();
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false,
                        drawBorder: false
                    },
                    ticks: {
                        color: '#94a0b8'
                    }
                },
                y: {
                    display: false, // Hide Y axis for cleaner look
                    grid: {
                        display: false
                    }
                }
            },
            interaction: {
                intersect: false,
                mode: 'index',
            },
        }
    });

});