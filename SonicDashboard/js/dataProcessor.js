
// dataProcessor.js

/**
 * Loads the chart and audio feature data, then merges them.
 * This function is the primary entry point for fetching and preparing the dataset.
 */
export async function loadAndProcessData() {
    try {
        // 1. Load both data files in parallel for efficiency.
        const [chartsRaw, featuresRaw] = await Promise.all([
            d3.csv("./data/charts_with_id_us.csv", (d) => ({
                rank: +d.rank,
                date: new Date(d.date),
                id: d.id,
                artist: d.artist,
                song: d.song
            })),
            d3.json("./data/audio_features_by_id_small.json")
        ]);


        // 2. Find the peak rank for each unique song.
        const songPeakRanks = new Map();
        chartsRaw.forEach(row => {
            if (!songPeakRanks.has(row.id) || row.rank < songPeakRanks.get(row.id).rank) {
                songPeakRanks.set(row.id, row);
            }
        });

        // 3. Merge chart data with audio features.
        const mergedData = [];
        songPeakRanks.forEach((song) => {
            const audioFeatures = featuresRaw[song.id];
            if (audioFeatures) {
                mergedData.push({ ...song, ...audioFeatures });
            }
        });

        console.log(`Data loaded and processed. ${mergedData.length} unique songs found.`);
        return mergedData;

    } catch (error) {
        console.error("Error loading or processing data:", error);
        // Return an empty array or handle the error as appropriate for the dashboard.
        return [];
    }
}

/**
 * Calculates statistics for a given year from the processed data.
 * @param {Array} data The merged and processed song data.
 * @param {number} year The year to filter by.
 * @returns {Object} An object containing stats for the year.
 */
export function getStatsForYear(data, year) {
    const filteredByYear = data.filter(d => d.date.getFullYear() === year);

    const features = ["danceability", "energy", "valence", "acousticness", "liveness", "speechiness"];

    // Helper function to calculate statistics for a given dataset.
    const calculateFeatureStats = (dataset) => {
        return features.map(feature => {
            const values = dataset.map(d => +d[feature]).sort(d3.ascending);
            return {
                axis: feature.charAt(0).toUpperCase() + feature.slice(1),
                q1: d3.quantile(values, 0.25) || 0,
                median: d3.quantile(values, 0.5) || 0,
                q3: d3.quantile(values, 0.75) || 0,
                min: d3.quantile(values, 0.05) || 0, // Using 5th percentile for a cleaner look
                max: d3.quantile(values, 0.95) || 0  // Using 95th percentile
            };
        });
    };

    // Calculate stats for all songs in the year.
    const globalStats = calculateFeatureStats(filteredByYear);

    // Split data into Top 10 vs. the rest.
    const top10 = filteredByYear.filter(d => d.rank <= 10);
    const rest = filteredByYear.filter(d => d.rank > 10);

    return {
        year: year,
        global: globalStats,
        comparison: {
            top10: calculateFeatureStats(top10),
            rest: calculateFeatureStats(rest)
        }
    };
}
