const express = require("express");
const router = express.Router();
const Pickup = require("../models/Pickup");
const { verifyToken } = require("../middleware/authMiddleware");

// @route   POST /api/pickups
// @desc    Volunteer schedules a new pickup
router.post("/", verifyToken, async (req, res) => {
  try {
    const { opportunity, address, city, pickupDate, timeSlot, wasteType, additionalNotes } = req.body;
    const newPickup = new Pickup({
      volunteer: req.user._id,
      opportunity,
      address,
      city,
      pickupDate,
      timeSlot,
      wasteType,
      additionalNotes
    });
    await newPickup.save();
    res.status(201).json(newPickup);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route   GET /api/pickups/volunteer
// @desc    Volunteer gets their pickup history
router.get("/volunteer", verifyToken, async (req, res) => {
  try {
    const pickups = await Pickup.find({ volunteer: req.user._id }).sort({ createdAt: -1 });
    res.json(pickups);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route   GET /api/pickups/ngo
// @desc    NGO gets all pickups for their city (using user location for area)
router.get("/ngo", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "ngo") return res.status(403).json({ message: "Access denied" });
    
    // Fetch all pending and accepted pickups
    const pickups = await Pickup.find({ 
      status: { $in: ["pending", "accepted", "in-transit"] } 
    }).populate("volunteer", "name phone email").sort({ createdAt: -1 });
    
    res.json(pickups);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route   PUT /api/pickups/:id/status
// @desc    NGO updates pickup status or confirms weight
router.put("/:id/status", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "ngo") return res.status(403).json({ message: "Access denied" });
    
    const { status, actualWeight, assignedTo } = req.body;
    const pickup = await Pickup.findById(req.params.id);
    
    if (!pickup) return res.status(404).json({ message: "Pickup not found" });
    
    if (status) pickup.status = status;
    if (actualWeight !== undefined) pickup.actualWeight = actualWeight;
    if (assignedTo) pickup.assignedTo = assignedTo;
    
    await pickup.save();
    res.json(pickup);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
