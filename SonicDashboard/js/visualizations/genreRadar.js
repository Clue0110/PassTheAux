export function createGenreRadar(containerId) {
    // 1. Setup Dimensions
    const width = 450, height = 400;
    const margin = 80; // Large margin for labels
    const radius = Math.min(width, height) / 2 - margin;

    d3.select(containerId).html("");

    const svg = d3.select(containerId)
        .append("svg")
        .attr("width", "100%")
        .attr("height", "100%")
        .attr("viewBox", `0 0 ${width} ${height}`)
        .append("g")
        .attr("transform", `translate(${width/2},${height/2})`);

    const rScale = d3.scaleLinear().range([0, radius]).domain([0, 1]);

    // 2. Update Function
    function update(data, colorHex) {
        const angleSlice = Math.PI * 2 / data.length;
        
        // Clear previous elements
        svg.selectAll("*").remove();

        // --- Grid ---
        [0.2, 0.4, 0.6, 0.8, 1.0].forEach(d => {
            svg.append("circle")
                .attr("r", rScale(d))
                .style("fill", "none")
                .style("stroke", "#333")
                .style("stroke-dasharray", "3,3");
        });

        // --- Axes ---
        const axes = svg.selectAll(".axis").data(data).enter().append("g");
        
        axes.append("line")
            .attr("x1", 0).attr("y1", 0)
            .attr("x2", (d, i) => rScale(1.1) * Math.cos(angleSlice * i - Math.PI/2))
            .attr("y2", (d, i) => rScale(1.1) * Math.sin(angleSlice * i - Math.PI/2))
            .style("stroke", "#444");

        axes.append("text")
            .attr("x", (d, i) => rScale(1.3) * Math.cos(angleSlice * i - Math.PI/2))
            .attr("y", (d, i) => rScale(1.3) * Math.sin(angleSlice * i - Math.PI/2))
            .text(d => d.axis)
            .style("text-anchor", "middle")
            .style("alignment-baseline", "middle")
            .style("fill", "#b3b3b3")
            .style("font-size", "11px")
            .style("font-weight", "600");

        // --- The Sweet Spot (Band) ---
        const areaGen = d3.areaRadial()
            .angle((d, i) => i * angleSlice)
            .innerRadius(d => rScale(d.q1))
            .outerRadius(d => rScale(d.q3))
            .curve(d3.curveLinearClosed);

        svg.append("path")
            .datum(data)
            .attr("d", areaGen)
            .style("fill", colorHex)
            .style("fill-opacity", 0.6);

        // --- Median Line ---
        const lineGen = d3.lineRadial()
            .angle((d, i) => i * angleSlice)
            .radius(d => rScale(d.median))
            .curve(d3.curveLinearClosed);

        svg.append("path")
            .datum(data)
            .attr("d", lineGen)
            .style("fill", "none")
            .style("stroke", "#fff")
            .style("stroke-width", 2)
            .style("stroke-dasharray", "4,2");
    }

    return { update };
}