
export function createOverlapChart(containerId) {
    const width = 500, height = 400;
    const margin = 50;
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

    function update(dataTop10, dataRest) {
        const angleSlice = Math.PI * 2 / dataTop10.length;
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
            .data(dataTop10).enter().append("g").attr("class", "axis");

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
            .style("font-size", "11px");

        const areaGen = d3.areaRadial()
            .angle((d, i) => i * angleSlice)
            .innerRadius(d => rScale(d.q1))
            .outerRadius(d => rScale(d.q3))
            .curve(d3.curveLinearClosed);

        // Draw Rest (Blue)
        svg.append("path")
            .datum(dataRest)
            .attr("d", areaGen)
            .style("fill", "#00BFFF")
            .style("fill-opacity", 0.4);

        // Draw Top 10 (Gold)
        svg.append("path")
            .datum(dataTop10)
            .attr("d", areaGen)
            .style("fill", "#FFD700")
            .style("fill-opacity", 0.5)
            .style("stroke", "#FFD700");
            
        // Legend
        const legend = svg.append("g").attr("transform", `translate(${-width/2 + 20}, ${-height/2 + 20})`);
        
        legend.append("rect").attr("fill", "#FFD700").attr("width", 10).attr("height", 10);
        legend.append("text").attr("x", 15).attr("y", 10).text("Top 10 Hits").style("fill", "#fff").style("font-size", "12px");
        
        legend.append("rect").attr("fill", "#00BFFF").attr("width", 10).attr("height", 10).attr("y", 20);
        legend.append("text").attr("x", 15).attr("y", 30).text("The Rest").style("fill", "#fff").style("font-size", "12px");
    }

    return { update };
}
