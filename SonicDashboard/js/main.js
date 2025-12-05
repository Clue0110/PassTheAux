import { loadAndProcessData, getStatsForYear } from './dataProcessor.js';
import { createRadialSweetSpot } from './visualizations/radialSweetSpot.js';
import { createBoxPlot } from './visualizations/boxPlot.js';
import { createOverlapChart } from './visualizations/overlapChart.js';

let fullData = [];

// 1. Initialize Charts
const radialChart = createRadialSweetSpot("#vis-sweet-spot");
const boxPlot = createBoxPlot("#vis-boxplot");
const overlapChart = createOverlapChart("#vis-overlap");

// 2. Load Data & Render Initial State
loadAndProcessData().then(data => {
    fullData = data;
    updateDashboard(2017); // Start at 2017
});

// 3. Handle Slider Interactions
const slider = document.getElementById("year-slider");
const yearDisplay = document.getElementById("year-display");

slider.addEventListener("input", (e) => {
    const year = +e.target.value;
    yearDisplay.innerText = year;
    updateDashboard(year);
});

// 4. Update Function
function updateDashboard(year) {
    if (fullData.length === 0) return;

    // Calculate stats for the selected year
    const stats = getStatsForYear(fullData, year);

    // Update Visualizations
    radialChart.update(stats.global);
    boxPlot.update(stats.global);
    overlapChart.update(stats.comparison.top10, stats.comparison.rest);
}