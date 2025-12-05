import { loadGenreData, getPopularStats, getGenreStats, getUniqueGenres } from './genreDataProcessor.js';
import { createGenreRadar } from './visualizations/genreRadar.js';

// 1. Initialize Charts
const popularChart = createGenreRadar("#vis-popular");
const genreChart = createGenreRadar("#vis-genre");

let fullData = [];

// 2. Load Data
loadGenreData().then(data => {
    fullData = data;
    initDashboard();
});

function initDashboard() {
    // A. Render Popular Chart (Static)
    const popStats = getPopularStats(fullData);
    popularChart.update(popStats, "#1DB954"); // Spotify Green

    // B. Populate Dropdown
    const genres = getUniqueGenres(fullData);
    const select = document.getElementById("genre-select");
    
    genres.forEach(g => {
        const opt = document.createElement("option");
        opt.value = g;
        opt.text = g.charAt(0).toUpperCase() + g.slice(1);
        select.appendChild(opt);
    });

    // C. Set Default & Add Listener
    // Default to 'acoustic' or first available
    select.value = "acoustic"; 
    updateGenreChart("acoustic");

    select.addEventListener("change", (e) => {
        updateGenreChart(e.target.value);
    });
}

function updateGenreChart(genre) {
    const stats = getGenreStats(fullData, genre);
    // Use Purple for Genre distinction
    genreChart.update(stats, "#9b59b6"); 
    
    document.getElementById("genre-title").innerText = `Genre: ${genre.toUpperCase()}`;
}