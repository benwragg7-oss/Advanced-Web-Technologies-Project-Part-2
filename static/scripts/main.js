// imports the functions from the other js files to be used in this file
import { zoomablebar1 } from "./zoomablebar.js";
import { scatterplot } from "./scatterplot.js";

// makes a dropdown menu variable from the dropdown menu in the html file.
const dropdown = document.getElementById("dropdown");

// fetches the data from the database for the selected year and then updates the charts.
async function fetchData(year) {
    const encodedYear = encodeURIComponent(year);

    const [barResult, scatterResult] = await Promise.all([
        fetch(`/FishCount?year=${encodedYear}`),
        fetch(`/AverageFishLength?year=${encodedYear}`)
    ]);

    const barData = await barResult.json();
    const scatterData = await scatterResult.json();

    zoomablebar1(barData);
    scatterplot(scatterData);
}

dropdown.addEventListener("change", () => {
    fetchData(dropdown.value);
});

// Fetch initial data for the default year (e.g., "all")
fetchData(dropdown.value);