const Report      = require("../models/Report");
const Opportunity = require("../models/Opportunity");
const User        = require("../models/User");
const { createNotification } = require("./notificationController");

/* ==============================
   CREATE REPORT
============================== */
exports.createReport = async (req, res) => {
  try {
    const { opportunityId, reason, description } = req.body;

    if (!reason) {
      return res.status(400).json({ message: "Reason is required" });
    }

    const opportunity = await Opportunity.findById(opportunityId);
    if (!opportunity) {
      return res.status(404).json({ message: "Opportunity not found" });
    }

    /* Prevent duplicate */
    const existingReport = await Report.findOne({
      reporter:    req.user.id,
      opportunity: opportunityId
    });

    if (existingReport) {
      return res.status(400).json({
        message: "You have already reported this opportunity"
      });
    }

    const report = await Report.create({
      reporter:    req.user.id,
      opportunity: opportunityId,
      reason,
      description
    });

    /* Increment report count */
    opportunity.reportCount += 1;
    opportunity.isReported   = true;

    /* Auto-hide at 3+ reports */
    if (opportunity.reportCount >= 3) {
      opportunity.isHidden     = true;
      opportunity.reportReason = "Hidden due to multiple reports";

      /* Notify NGO their post was auto-hidden */
      await createNotification(
        opportunity.ngo,
        `Your opportunity "${opportunity.title}" was automatically hidden due to multiple reports`,
        "post_deleted",
        opportunity._id,
        "Opportunity"
      );

      /* Real-time: remove from all opportunity lists */
      if (global.io) {
        global.io.emit("opportunityDeleted", {
          opportunityId: opportunity._id.toString()
        });
      }
    }

    await opportunity.save();

    /* Notify all admins */
    const admins = await User.find({ role: "admin" });
    for (const admin of admins) {
      await createNotification(
        admin._id,
        `Opportunity "${opportunity.title}" was reported (${opportunity.reportCount} report${opportunity.reportCount > 1 ? "s" : ""})`,
        "report",
        opportunity._id,
        "Opportunity"
      );
    }

    /* Real-time: push to admin moderation page instantly */
    if (global.io) {
      const populatedReport = await Report.findById(report._id)
        .populate("reporter",    "name email")
        .populate("opportunity", "title location reportCount isHidden status image ngo");

      global.io.emit("newReport", populatedReport);
    }

    res.status(201).json({
      success: true,
      message: "Report submitted successfully"
    });

  } catch (err) {
    console.log("REPORT ERROR:", err);
    res.status(500).json({ message: "Server Error" });
  }
};

/* ==============================
   GET ALL REPORTS (ADMIN)
============================== */
exports.getAllReports = async (req, res) => {
  try {
    const reports = await Report.find()
      .populate("reporter",    "name email")
      .populate("opportunity", "title location reportCount isHidden status image ngo")
      .sort({ createdAt: -1 });

    res.status(200).json(reports);
  } catch (err) {
    console.log("GET REPORTS ERROR:", err);
    res.status(500).json({ message: "Server Error" });
  }
};

/* ==============================
   RESOLVE REPORT — delete the opportunity
============================== */
exports.resolveReport = async (req, res) => {
  try {
    const { reason } = req.body;

    const report = await Report.findById(req.params.id)
      .populate("opportunity");

    if (!report) {
      return res.status(404).json({ message: "Report not found" });
    }

    const opportunity = report.opportunity;

    if (!opportunity) {
      return res.status(404).json({ message: "Opportunity already deleted" });
    }

    /* Delete the opportunity */
    await Opportunity.findByIdAndDelete(opportunity._id);

    /* Mark all reports for this opportunity as resolved */
    await Report.updateMany(
      { opportunity: opportunity._id },
      { status: "resolved" }
    );

    /* Notify NGO */
    await createNotification(
      opportunity.ngo,
      `Your opportunity "${opportunity.title}" was removed after review. Reason: ${reason || "Policy violation"}`,
      "post_deleted",
      null,
      null
    );

    /* Real-time: remove from all opportunity lists */
    if (global.io) {
      global.io.emit("opportunityDeleted", {
        opportunityId: opportunity._id.toString()
      });
    }

    res.status(200).json({
      message: "Opportunity removed and reports resolved"
    });

  } catch (err) {
    console.log("RESOLVE REPORT ERROR:", err);
    res.status(500).json({ message: "Server Error" });
  }
};

/* ==============================
   DISMISS REPORT — keep opportunity, mark reviewed
============================== */
exports.dismissReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id)
      .populate("opportunity");

    if (!report) {
      return res.status(404).json({ message: "Report not found" });
    }

    report.status = "reviewed";
    await report.save();

    /* Unhide opportunity if it was auto-hidden */
    if (report.opportunity) {
      await Opportunity.findByIdAndUpdate(report.opportunity._id, {
        isHidden:   false,
        isReported: false
      });

      /* Real-time: restore opportunity to lists */
      if (global.io) {
        const restored = await Opportunity.findById(report.opportunity._id)
          .populate("ngo", "name email");
        global.io.emit("newOpportunity", restored);
      }
    }

    res.status(200).json({ message: "Report dismissed" });

  } catch (err) {
    console.log("DISMISS REPORT ERROR:", err);
    res.status(500).json({ message: "Server Error" });
  }
};