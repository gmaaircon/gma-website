// Tells Bing (which powers ChatGPT search and Copilot), Yandex and other IndexNow
// search engines about every page on the site after each live deploy, so new and
// changed pages are picked up within hours rather than weeks.
// Only runs on the live site, never on previews. A failure never breaks the deploy.
const fs = require("fs");
const path = require("path");

const KEY = "0880203742707c0ad84751a09c17f177";
const HOST = "gma-ac.com";

module.exports = {
  async onSuccess({ constants, utils }) {
    if (process.env.CONTEXT !== "production") return;
    try {
      const xml = fs.readFileSync(path.join(constants.PUBLISH_DIR, "sitemap.xml"), "utf8");
      const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
      urlList.push("https://" + HOST + "/llms.txt");
      const res = await fetch("https://api.indexnow.org/indexnow", {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify({ host: HOST, key: KEY, keyLocation: "https://" + HOST + "/" + KEY + ".txt", urlList }),
      });
      console.log("IndexNow: submitted " + urlList.length + " URLs, response " + res.status);
    } catch (err) {
      console.log("IndexNow: skipped (" + err.message + ")");
    }
  },
};
