// GitHub Pages serves this script on the custom 404 instead of applying _redirects.
const base = new URL("../../", import.meta.url);
const path = location.pathname.slice(base.pathname.length);
const name = new URLSearchParams(location.search).get("nome");
let destination;

if (path === "open.php" || path === "download.php") {
  const manual = /^(ArchiMED Suite|Ardet Imaging|Deep-View|Nical Image Plus|OrisWinDGSuite)_v5_(ENG|ITA)_2023-12\.pdf$/;
  if (manual.test(name)) destination = "assets/manuals/" + name.replaceAll(" ", "-");
} else if (path === "video/" || path === "video") {
  destination = "video-tutorials/";
} else if (/^video\/(Dental|VetIntra|VetFullBody)\/Video\/[^/]+\.mp4$/.test(path)) {
  destination = "assets/" + path;
}

if (destination && location.pathname.startsWith(base.pathname)) {
  const url = new URL(destination, base);
  url.hash = location.hash;
  location.replace(url);
}
