import { loadAndProcessData, getStatsForYear } from './dataProcessor.js';

const features = ["danceability", "energy", "valence", "acousticness", "liveness", "speechiness"];
let audioFeaturesData = {};
let fullData = [];

// 1. Load Data
Promise.all([
    d3.json("./data/audio_features_by_id.json"),
    loadAndProcessData()
]).then(([audioData, processedData]) => {
    audioFeaturesData = audioData;
    fullData = processedData;
    console.log("Audio features and full data loaded:", audioFeaturesData, fullData);
    
    // Initial render of the sweet spot chart for the default year
    const initialYear = +document.getElementById("year-slider").value;
    const initialStats = getStatsForYear(fullData, initialYear);
    renderSweetSpotChart(initialStats.global);
});

// 2. Handle Submit Button Click
const submitBtn = document.getElementById("submit-btn");
submitBtn.addEventListener("click", () => {
    const songId = document.getElementById("song-id").value;
    if (audioFeaturesData[songId]) {
        const songFeatures = audioFeaturesData[songId];
        const year = +document.getElementById("year-slider").value;
        const stats = getStatsForYear(fullData, year);
        renderSweetSpotChart(stats.global, songFeatures);
        const verdict = getVerdict(stats.global, songFeatures);
        document.getElementById("verdict").textContent = verdict;
    } else {
        alert("Song ID not found.");
    }
});

// 3. Handle Slider Interactions
const slider = document.getElementById("year-slider");
slider.addEventListener("input", (e) => {
    const year = +e.target.value;
    const stats = getStatsForYear(fullData, year);
    const songId = document.getElementById("song-id").value;
    if (audioFeaturesData[songId]) {
        const songFeatures = audioFeaturesData[songId];
        renderSweetSpotChart(stats.global, songFeatures);
        const verdict = getVerdict(stats.global, songFeatures);
        document.getElementById("verdict").textContent = verdict;
    } else {
        renderSweetSpotChart(stats.global);
    }
});


// 4. Render Sweet Spot Chart
function renderSweetSpotChart(stats, songFeatures) {
    const containerId = "#vis-sweet-spot";
    const width = 500,
        height = 400;
    const margin = 50;
    const radius = Math.min(width, height) / 2 - margin;

    d3.select(containerId).html("");

    const svg = d3.select(containerId)
        .append("svg")
        .attr("width", "100%")
        .attr("height", "100%")
        .attr("viewBox", `0 0 ${width} ${height}`)
        .append("g")
        .attr("transform", `translate(${width / 2},${height / 2})`);

    const rScale = d3.scaleLinear().range([0, radius]).domain([0, 1]);

    const angleSlice = Math.PI * 2 / stats.length;

    // 1. Grid
    [0.2, 0.4, 0.6, 0.8, 1.0].forEach(d => {
        svg.append("circle")
            .attr("r", rScale(d))
            .style("fill", "none")
            .style("stroke", "#333")
            .style("stroke-dasharray", "3,3");
    });

    // 2. Axes
    const axes = svg.selectAll(".axis")
        .data(stats).enter().append("g").attr("class", "axis");

    axes.append("line")
        .attr("x1", 0).attr("y1", 0)
        .attr("x2", (d, i) => rScale(1.1) * Math.cos(angleSlice * i - Math.PI / 2))
        .attr("y2", (d, i) => rScale(1.1) * Math.sin(angleSlice * i - Math.PI / 2))
        .style("stroke", "#444");

    axes.append("text")
        .attr("x", (d, i) => rScale(1.25) * Math.cos(angleSlice * i - Math.PI / 2))
        .attr("y", (d, i) => rScale(1.25) * Math.sin(angleSlice * i - Math.PI / 2))
        .text(d => d.axis)
        .style("text-anchor", "middle")
        .style("fill", "#b3b3b3")
        .style("font-size", "10px");

    // 3. The Sweet Spot Area (Q1-Q3)
    const areaGen = d3.areaRadial()
        .angle((d, i) => i * angleSlice)
        .innerRadius(d => rScale(d.q1))
        .outerRadius(d => rScale(d.q3))
        .curve(d3.curveLinearClosed);

    svg.append("path")
        .datum(stats)
        .attr("d", areaGen)
        .style("fill", "#1DB954")
        .style("fill-opacity", 0.6);

    // 4. Song Fingerprint
    if (songFeatures) {
        const lineGen = d3.lineRadial()
            .angle((d, i) => i * angleSlice)
            .radius(d => rScale(songFeatures[d.axis.toLowerCase()]))
            .curve(d3.curveLinearClosed);

        svg.append("path")
            .datum(stats)
            .attr("d", lineGen)
            .style("fill", "none")
            .style("stroke", "#fff")
            .style("stroke-width", 2);
    }
}

function getVerdict(stats, songFeatures) {
    if (!songFeatures) return "";

    const threshold = 0.15; // 15% threshold
    let inTheSweetSpot = true;
    for (const feature of features) {
        const featureStats = stats.find(s => s.axis.toLowerCase() === feature);
        const value = songFeatures[feature];

        if (feature === "danceability" || feature === "energy") {
            if (value < (featureStats.q1 * (1 - threshold))) {
                inTheSweetSpot = false;
                break;
            }
        } else {
            if (value < (featureStats.q1 * (1 - threshold)) || value > (featureStats.q3 * (1 + threshold))) {
                inTheSweetSpot = false;
                break;
            }
        }
    }

    return inTheSweetSpot ? "Okay!" : "Don't embarass yourself!";
}
