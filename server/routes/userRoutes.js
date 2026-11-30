const express = require("express");
const router = express.Router();

const { getPublicProfile } = require("../controllers/userController");
const { sendContactMessage } = require("../controllers/contactController");

router.get("/:username", getPublicProfile);
router.post("/:username/contact", sendContactMessage);

module.exports = router;