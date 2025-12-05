export function createBoxPlot(containerId) {
    const width = 400, height = 350;
    const margin = {top: 20, right: 20, bottom: 30, left: 40};

    d3.select(containerId).html("");

    const svg = d3.select(containerId)
        .append("svg")
        .attr("width", "100%")
        .attr("height", "100%")
        .attr("viewBox", `0 0 ${width} ${height}`)
        .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    const x = d3.scaleBand().range([0, width - margin.left - margin.right]).padding(0.4);
    const y = d3.scaleLinear().range([height - margin.top - margin.bottom, 0]).domain([0, 1]);

    // Y Axis (Static)
    svg.append("g").call(d3.axisLeft(y).ticks(5)).style("color", "#666");

    function update(data) {
        x.domain(data.map(d => d.axis));

        // Clean dynamic elements
        svg.selectAll(".dynamic").remove();

        // X Axis
        svg.append("g")
            .attr("class", "dynamic")
            .attr("transform", `translate(0,${height - margin.top - margin.bottom})`)
            .call(d3.axisBottom(x))
            .style("color", "#666")
            .selectAll("text").style("fill", "#b3b3b3");

        const g = svg.append("g").attr("class", "dynamic");

        // Whiskers
        g.selectAll("vertLines")
            .data(data).enter().append("line")
            .attr("x1", d => x(d.axis) + x.bandwidth()/2)
            .attr("x2", d => x(d.axis) + x.bandwidth()/2)
            .attr("y1", d => y(d.min))
            .attr("y2", d => y(d.max))
            .attr("stroke", "#b3b3b3");

        // Boxes
        g.selectAll("boxes")
            .data(data).enter().append("rect")
            .attr("x", d => x(d.axis))
            .attr("y", d => y(d.q3))
            .attr("height", d => y(d.q1) - y(d.q3))
            .attr("width", x.bandwidth())
            .style("fill", "#1DB954")
            .style("opacity", 0.7);

        // Medians
        g.selectAll("medianLines")
            .data(data).enter().append("line")
            .attr("x1", d => x(d.axis))
            .attr("x2", d => x(d.axis) + x.bandwidth())
            .attr("y1", d => y(d.median))
            .attr("y2", d => y(d.median))
            .attr("stroke", "white");
    }

    return { update };
}