// Preserve bookmarks to the former combined library, including GitHub Pages subpaths.
const tutorialSections = ["#tutorials", "#dental", "#module-3d", "#veterinary", "#intraoral", "#total-body"];
const destination = tutorialSections.includes(location.hash) ? "../video-tutorials/" : "../manuals/";
location.replace(destination + location.search + location.hash);
