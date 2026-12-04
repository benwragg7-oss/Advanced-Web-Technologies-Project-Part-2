// I got the zoomable bar chart code from this website: https://observablehq.com/@d3/zoomable-bar-chart

// this function takes the data from the main.js file and converts it into a zoomable bar chart using D3.js.
export function zoomablebar1(rows) {
    const container = d3.select("#zoomablebar1");
    container.selectAll("*").remove(); // Clear previous chart

        const data = rows.map(d => ({
            sName: d[0],      // Species name
            fcount: d[1]    // Fish count
        }));

        drawChart(data);
    }

// This function converts the fetched data from the script above into a zoomable bar chart useing D3.js.
function drawChart(data) {

  // Sets the dimensions of the bar chart.
    const width = 928;
    const height = 500;

    const marginTop = 20;
    const marginRight = 20;
    const marginBottom = 120;
    const marginLeft = 60;

    // creates the x scale for the bar chart and sorts the data in decending order.
    const x = d3.scaleBand()
      .domain(d3.sort(data, d => -d.fcount).map(d => d.sName))
      .range([marginLeft, width - marginRight])
      .padding(0.1);

    const xAxis = d3.axisBottom(x).tickSizeOuter(0);

    // creates the y scale for the bar char and sets the max value to the highest fish count in the dataset.
    const y = d3.scaleLinear()
        .domain([0, d3.max(data, d => d.fcount)]).nice()
        .range([height - marginBottom, marginTop]);

    // creates the svg element to store the bar chart and set its dimensions.
    const svg = d3.select("#zoomablebar1")
        .append("svg")
        .attr("viewBox", [0, 0, width, height])
        .attr("width", width)
        .attr("height", height)
        .attr("style", "max-width: 100%; height: auto;")
        .call(zoom);

    // Group for the bars in the bar chart
    svg.append("g")
        .attr("class", "bars")
        .attr("fill", "#18153F")
        .selectAll("rect")
        .data(data)
        .join("rect")
        .attr("x", d => x(d.sName))
        .attr("y", d => y(d.fcount))
        .attr("height", d => y(0) - y(d.fcount))
        .attr("width", x.bandwidth());
  
    
    // group for the x axis in the bar chart. name of the species is under the bars.
    svg.append("g")
        .attr("class", "x-axis")
        .attr("transform", `translate(0,${height - marginBottom})`)
        .call(xAxis)
        .attr("font-size", 15);


    // group for the y axis in the bar chart. the count of the species is on the left side of the bars.
    svg.append("g")
        .attr("class", "y-axis")
        .attr("transform", `translate(${marginLeft},0)`)
        .call(d3.axisLeft(y))
        .call(g => g.select(".domain").remove())
        .attr("font-size", 20);

    // Zoom setup
    function zoom(svg) {
    const extent = [[marginLeft, marginTop],[width - marginRight, height - marginTop]];

    svg.call(d3.zoom()
        .scaleExtent([1, 8])
        .translateExtent(extent)
        .extent(extent)
        .on("zoom", zoomed)
    );

    function zoomed(event) {
      x.range([marginLeft, width - marginRight].map(d => event.transform.applyX(d)));
      svg.selectAll(".bars rect").attr("x", d => x(d.sName)).attr("width", x.bandwidth());
      svg.select(".x-axis").call(xAxis);
    }
  }
}

