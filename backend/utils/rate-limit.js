const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 20;

// shortcut: in-memory, single instance; use a shared store when scaled out
const rateLimit = (field, { failuresOnly = false } = {}) => {
  const hits = new Map();

  return (req, res, next) => {
    const now = Date.now();
    for (const [ip, { reset }] of hits) if (reset <= now) hits.delete(ip);

    const entry = hits.get(req.ip) || { count: 0, reset: now + WINDOW_MS };
    hits.set(req.ip, entry);

    // Counted up front so parallel guesses can't slip past, refunded on success
    if (++entry.count > MAX_ATTEMPTS) {
      const err = new Error("Too many attempts");
      err.status = 429;
      err.title = "Too many attempts";
      err.errors = { [field]: "Too many attempts. Try again in 15 minutes." };
      return next(err);
    }
    if (failuresOnly) {
      res.on("finish", () => res.statusCode < 400 && entry.count--);
    }
    next();
  };
};

module.exports = { rateLimit };
