// I got the scatter plot chart code from this website: https://observablehq.com/@d3/scatterplot/2

// this function takes the data from the main.js file and converts it into a scatter plot using D3.js.
export function scatterplot(rows) {
    const container = d3.select("#scatterplot");
    container.selectAll("*").remove(); // Clear previous chart

        const data = rows.map(d => ({
            sName: d[0],      // species name
            fcount: d[1],    // fish count
            alength: d[2]    // average fish length
        }));

        drawChart(data);
    }

function drawChart(data) {


// Specify the chart’s dimensions.
  const width = 928;
  const height = 600;
  const marginTop = 25;
  const marginRight = 20;
  const marginBottom = 40;
  const marginLeft = 55;

  // Prepare the scales for positional encoding.
  const x = d3.scaleLinear()
    .domain(d3.extent(data, d => d.fcount)).nice()
    .range([marginLeft, width - marginRight]);

  const y = d3.scaleLinear()
    .domain(d3.extent(data, d => d.alength)).nice()
    .range([height - marginBottom, marginTop]);

  // Create the SVG container.
  const svg = d3.select("#scatterplot")
    .append("svg")
      .attr("viewBox", [0, 0, width, height])
      .attr("style", "max-width: 100%; height: auto; font: 10px sans-serif;");

  // Create the axes.
  svg.append("g")
    .attr("transform", `translate(0,${height - marginBottom})`)
    .call(d3.axisBottom(x).ticks(width / 80))
    .call(g => g.select(".domain").remove())
    .call(g => g.append("text")
        .attr("x", width)
        .attr("y", marginBottom - 4)
        .attr("fill", "currentColor")
        .attr("text-anchor", "end")
        .text("Fish Count →"));

  svg.append("g")
    .attr("transform", `translate(${marginLeft},0)`)
    .call(d3.axisLeft(y))
    .call(g => g.select(".domain").remove())
    .call(g => g.append("text")
        .attr("x", -marginLeft)
        .attr("y", 10)
        .attr("fill", "currentColor")
        .attr("text-anchor", "start")
        .text("↑ Average Fish Length"));

  // Create the grid.
  svg.append("g")
    .attr("stroke", "currentColor")
    .attr("stroke-opacity", 0.1)
    .call(g => g.append("g")
      .selectAll("line")
      .data(x.ticks())
      .join("line")
        .attr("x1", d => 0.5 + x(d))
        .attr("x2", d => 0.5 + x(d))
        .attr("y1", marginTop)
        .attr("y2", height - marginBottom))
    .call(g => g.append("g")
      .selectAll("line")
      .data(y.ticks())
      .join("line")
        .attr("y1", d => 0.5 + y(d))
        .attr("y2", d => 0.5 + y(d))
        .attr("x1", marginLeft)
        .attr("x2", width - marginRight));

  // Add a layer of dots.
  svg.append("g")
      .attr("stroke", "#18153F")
      .attr("stroke-width", 1.5)
      .attr("fill", "none")
    .selectAll("circle")
    .data(data)
    .join("circle")
      .attr("cx", d => x(d.fcount))
      .attr("cy", d => y(d.alength))
      .attr("r", 3);

  // Add a layer of labels.
  svg.append("g")
      .attr("font-family", "sans-serif")
      .attr("font-size", 10)
    .selectAll("text")
    .data(data)
    .join("text")
      .attr("dy", "0.35em")
      .attr("x", d => x(d.fcount) + 7)
      .attr("y", d => y(d.alength))
      .text(d => d.sName);

      
}