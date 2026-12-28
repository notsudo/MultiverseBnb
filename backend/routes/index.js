const express = require("express");
const router = express.Router();
const apiRouter = require("./api");

router.use("/api", apiRouter);

// Static routes
// Serve React build files in production
if (process.env.NODE_ENV === "production") {
  const path = require("path");
  const build = path.resolve(__dirname, "../../frontend/build");
  const assets = path.join(build, "assets") + path.sep;

  const sendIndex = (req, res) => {
    res.cookie("XSRF-TOKEN", req.csrfToken());
    res.set("Cache-Control", "no-cache");
    res.sendFile(path.join(build, "index.html"));
  };

  // Serve the frontend's index.html file at the root route
  router.get(["/", "/index.html"], sendIndex);

  // Serve the static assets in the frontend's build folder
  router.use(
    express.static(build, {
      setHeaders: (res, file) => {
        // Vite puts a content hash in every file name under /assets
        if (file.startsWith(assets)) {
          res.set("Cache-Control", "public, max-age=31536000, immutable");
        }
      },
    })
  );

  // Serve the frontend's index.html file at all other routes NOT starting with /api
  router.get(/^(?!\/?api).*/, sendIndex);
}

// Add a XSRF-TOKEN cookie in development
if (process.env.NODE_ENV !== "production") {
  router.get("/api/csrf/restore", (req, res) => {
    res.cookie("XSRF-TOKEN", req.csrfToken());
    res.status(201).json({});
  });
}

module.exports = router;
