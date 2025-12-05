export function createRadialSweetSpot(containerId) {
    const width = 400, height = 350;
    const margin = 40;
    const radius = Math.min(width, height) / 2 - margin;

    // Clear previous
    d3.select(containerId).html("");

    const svg = d3.select(containerId)
        .append("svg")
        .attr("width", "100%")
        .attr("height", "100%")
        .attr("viewBox", `0 0 ${width} ${height}`)
        .append("g")
        .attr("transform", `translate(${width/2},${height/2})`);

    const rScale = d3.scaleLinear().range([0, radius]).domain([0, 1]);

    // Update Function
    function update(data) {
        const angleSlice = Math.PI * 2 / data.length;

        // Clean up
        svg.selectAll("*").remove();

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
            .data(data).enter().append("g").attr("class", "axis");

        axes.append("line")
            .attr("x1", 0).attr("y1", 0)
            .attr("x2", (d, i) => rScale(1.1) * Math.cos(angleSlice * i - Math.PI/2))
            .attr("y2", (d, i) => rScale(1.1) * Math.sin(angleSlice * i - Math.PI/2))
            .style("stroke", "#444");

        axes.append("text")
            .attr("x", (d, i) => rScale(1.25) * Math.cos(angleSlice * i - Math.PI/2))
            .attr("y", (d, i) => rScale(1.25) * Math.sin(angleSlice * i - Math.PI/2))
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
            .datum(data)
            .attr("d", areaGen)
            .style("fill", "#1DB954")
            .style("fill-opacity", 0.6);
            
        // 4. Median Line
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