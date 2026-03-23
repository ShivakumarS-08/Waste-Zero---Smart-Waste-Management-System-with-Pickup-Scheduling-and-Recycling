const express = require("express");
const router  = express.Router();

const {
  createReport,
  getAllReports,
  resolveReport,
  dismissReport
} = require("../controllers/reportController");

const {
  verifyToken,
  authorizeRoles
} = require("../middleware/authMiddleware");

/* Volunteer submits a report */
router.post("/", verifyToken, createReport);

/* Admin views all reports */
router.get(
  "/",
  verifyToken,
  authorizeRoles("admin"),
  getAllReports
);

/* Admin resolves report — deletes the opportunity */
router.put(
  "/:id/resolve",
  verifyToken,
  authorizeRoles("admin"),
  resolveReport
);

/* Admin dismisses report — keeps the opportunity */
router.put(
  "/:id/dismiss",
  verifyToken,
  authorizeRoles("admin"),
  dismissReport
);

module.exports = router;