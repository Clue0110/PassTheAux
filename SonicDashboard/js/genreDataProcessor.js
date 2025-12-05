export async function loadGenreData() {
    // Load the new CSV file
    const rawData = await d3.csv("./data/songs_with_genre.csv", d3.autoType);
    return rawData;
}

// Helper to calculate Q1, Median, Q3 for an array of numbers
function getQuartiles(values) {
    values.sort(d3.ascending);
    return {
        q1: d3.quantile(values, 0.25) || 0,
        median: d3.quantile(values, 0.5) || 0,
        q3: d3.quantile(values, 0.75) || 0
    };
}

export function getStats(data, features) {
    return features.map(feat => {
        const values = data.map(d => d[feat]);
        const stats = getQuartiles(values);
        return {
            axis: feat.charAt(0).toUpperCase() + feat.slice(1),
            ...stats
        };
    });
}

export function getPopularStats(data) {
    // Sort by popularity desc, take top 100
    const top100 = [...data].sort((a, b) => b.popularity - a.popularity).slice(0, 100);
    const features = ["danceability", "energy", "valence", "acousticness", "liveness", "speechiness"];
    return getStats(top100, features);
}

export function getGenreStats(data, genre) {
    const filtered = data.filter(d => d.track_genre === genre);
    const features = ["danceability", "energy", "valence", "acousticness", "liveness", "speechiness"];
    return getStats(filtered, features);
}

export function getUniqueGenres(data) {
    return [...new Set(data.map(d => d.track_genre))].sort();
}