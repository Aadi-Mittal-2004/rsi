// Return only the hosting edge's country code. Never cache a visitor's result.
export default function market(req, res) {
  const country = req.headers["x-vercel-ip-country"];
  res.setHeader("Cache-Control", "private, no-store");
  res.status(200).json({ country: typeof country === "string" && /^[A-Z]{2}$/.test(country) ? country : "" });
}
