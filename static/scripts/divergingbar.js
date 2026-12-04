// i got the diverging bar chart code from this website: https://observablehq.com/@d3/diverging-bar-chart/2

// This script fetches fish length data from the database.db and converts it into a JSON format for the D3.js chart

fetch("/FishLength")
    .then(response => response.json())
    .then(rows => {

        const data = rows.map(d => ({
            sName: d[0],      // Species name
            fLength: d[1]    // Fish length
        }));

        drawChart(data);
    });


// This function converts the fetched data from the script above into a zoomable bar chart useing D3.js.
function drawChart(data) {

  // Specify the chart’s dimensions.
  const width = 928;
  const barHeight = 40;
  const marginTop = 30;
  const marginRight = 60;
  const marginBottom = 10;
  const marginLeft = 60;
  const height = Math.ceil((data.length + 0.1) * barHeight) + marginTop + marginBottom;

  // Create the positional scales.
  const x = d3.scaleLinear()
    .domain(d3.extent(data, d => d.fLength)).nice()
    .rangeRound([marginLeft, width - marginRight]);

  const y = d3.scaleBand()
    .domain(data.map(d => d.sName))
    .rangeRound([marginTop, height - marginBottom])
    .padding(0.1);

      // Create the format function.
const format = d3.format("+.1f");
const tickFormat = d3.format("+.0f");

    // creates the svg element to store the bar chart and set its dimensions.
    const svg = d3.select("#divergingbar1")
        .append("svg")
        .attr("viewBox", [0, 0, width, height])
        .attr("width", width)
        .attr("height", height)
        .attr("style", "max-width: 100%; height: auto;")

  // Add a rect for each state.
  svg.append("g")
    .selectAll()
    .data(data)
    .join("rect")
      .attr("fill", (d) => d3.schemeRdBu[3][d.fLength > 0 ? 2 : 0])
      .attr("x", (d) => x(Math.min(d.fLength, 0)))
      .attr("y", (d) => y(d.sName))
      .attr("width", d => Math.abs(x(d.fLength) - x(0)))
      .attr("height", y.bandwidth())
      .attr("fill", "#18153F");

  // Add a text label for each state.
  svg.append("g")
      .attr("font-family", "sans-serif")
      .attr("font-size", 20)
    .selectAll()
    .data(data)
    .join("text")
      .attr("text-anchor", d => d.fLength < 0 ? "end" : "start")
      .attr("x", (d) => x(d.fLength) + Math.sign(d.fLength - 0) * 4)
      .attr("y", (d) => y(d.sName) + y.bandwidth() / 2)
      .attr("dy", "0.35em")
      .text(d => format(d.fLength));

  // Add the axes and grid lines.
  svg.append("g")
    .attr("transform", `translate(0,${marginTop})`)
    .call(d3.axisTop(x).ticks(width / 80).tickFormat(tickFormat))
    .call(g => g.selectAll(".tick line").clone()
          .attr("y2", height - marginTop - marginBottom)
          .attr("stroke-opacity", 0.1))
    .call(g => g.select(".domain").remove())
    .attr("font-size", 20);

  svg.append("g")
    .attr("transform", `translate(${x(0)},0)`)
    .call(d3.axisLeft(y).tickSize(0).tickPadding(6))
    .call(g => g.selectAll(".tick text").filter((d, i) => data[i].fLength < 0)
        .attr("text-anchor", "start")
        .attr("x", 6))
        .attr("font-size", 20);
}
