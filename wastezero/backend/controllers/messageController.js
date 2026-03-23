const mongoose = require("mongoose");
const Message  = require("../models/Message");
const { createNotification } = require("./notificationController");

/* ==============================
   SEND MESSAGE
============================== */
const sendMessage = async (req, res) => {
  try {
    const { receiverId, message, opportunityId } = req.body;

    if (!receiverId || !message) {
      return res.status(400).json({ message: "Receiver and message required" });
    }

    const newMessage = new Message({
      sender:      req.user.id,
      receiver:    receiverId,
      message,
      opportunity: opportunityId || null
    });

    await newMessage.save();

    const populatedMessage = await Message.findById(newMessage._id)
      .populate("sender",   "name")
      .populate("receiver", "name");

    const senderName = populatedMessage.sender?.name || "Someone";

    /* NOTIFICATION — goes to bell as message type */
    await createNotification(
      receiverId,
      `${senderName} sent you a message`,
      "message",
      newMessage._id,
      "Message"
    );

    /* REAL-TIME: deliver message instantly to receiver's chat window */
    if (global.io) {
      global.io
        .to(receiverId.toString())
        .emit("receiveMessage", populatedMessage);
    }

    res.status(201).json(populatedMessage);

  } catch (err) {
    console.error("Send Message Error:", err);
    res.status(500).json({ message: "Failed to send message", error: err.message });
  }
};

/* ==============================
   GET CHAT HISTORY
============================== */
const getChatHistory = async (req, res) => {
  try {
    const { userId } = req.params;

    const messages = await Message.find({
      $or: [
        { sender: req.user.id, receiver: userId },
        { sender: userId,      receiver: req.user.id }
      ]
    })
      .populate("sender",   "name")
      .populate("receiver", "name")
      .sort({ createdAt: 1 });

    /* Mark incoming messages as read */
    await Message.updateMany(
      { sender: userId, receiver: req.user.id, isRead: false },
      { isRead: true }
    );

    /* REAL-TIME: tell sender their messages were read */
    if (global.io) {
      global.io
        .to(userId.toString())
        .emit("messagesRead", { by: req.user.id });
    }

    res.json(messages);

  } catch (err) {
    console.error("Chat History Error:", err);
    res.status(500).json({ message: "Failed to load messages", error: err.message });
  }
};

/* ==============================
   GET CONVERSATIONS
============================== */
const getConversations = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);

    const conversations = await Message.aggregate([
      {
        $match: {
          $or: [{ sender: userId }, { receiver: userId }]
        }
      },
      {
        $addFields: {
          chatUser: {
            $cond: [{ $eq: ["$sender", userId] }, "$receiver", "$sender"]
          }
        }
      },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id:         "$chatUser",
          lastMessage: { $first: "$message" },
          createdAt:   { $first: "$createdAt" },
          unreadCount: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ["$receiver", userId] },
                    { $eq: ["$isRead", false] }
                  ]
                },
                1,
                0
              ]
            }
          }
        }
      },
      {
        $lookup: {
          from:         "users",
          localField:   "_id",
          foreignField: "_id",
          as:           "user"
        }
      },
      { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id:         1,
          lastMessage: 1,
          createdAt:   1,
          unreadCount: 1,
          name:        "$user.name"
        }
      }
    ]);

    res.json(conversations);

  } catch (err) {
    console.error("Conversation Error:", err);
    res.status(500).json({ message: "Failed to load conversations", error: err.message });
  }
};

/* ==============================
   GET UNREAD COUNT
============================== */
const getUnreadCount = async (req, res) => {
  try {
    const count = await Message.countDocuments({
      receiver: req.user.id,
      isRead:   false
    });

    res.json({ count });

  } catch (err) {
    console.error("Unread Count Error:", err);
    res.status(500).json({ message: "Failed to get unread count", error: err.message });
  }
};

module.exports = { sendMessage, getChatHistory, getConversations, getUnreadCount };