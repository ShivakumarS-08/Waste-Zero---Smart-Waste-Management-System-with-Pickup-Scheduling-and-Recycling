const mongoose = require("mongoose");

const pickupSchema = new mongoose.Schema({
  volunteer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  opportunity: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Opportunity",
    required: true
  },
  address: {
    type: String,
    required: true
  },
  city: {
    type: String,
    required: true
  },
  pickupDate: {
    type: String,
    required: true
  },
  timeSlot: {
    type: String,
    required: true
  },
  wasteType: {
    type: String,
    required: true
  },
  additionalNotes: {
    type: String
  },
  status: {
    type: String,
    enum: ["pending", "accepted", "in-transit", "completed", "cancelled"],
    default: "pending"
  },
  actualWeight: {
    type: Number, // kg, updated when completed
    default: 0
  },
  assignedTo: {
    type: String // Name of driver/agent
  }
}, { timestamps: true });

module.exports = mongoose.model("Pickup", pickupSchema);
