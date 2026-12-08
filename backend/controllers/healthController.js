const getHealth = (req, res) => {
  res.status(200).json({ status: "ok", service: "placement-portal-api" });
};

module.exports = { getHealth };
