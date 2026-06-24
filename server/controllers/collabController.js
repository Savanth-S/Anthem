const {
  CollabPost,
  CollabRequest,
} = require("../models/CollabPost");

const User = require("../models/User");
const Conversation = require("../models/Conversation");

const safeCreateNotification = async ({
  recipientId,
  senderId,
  message,
  io,
}) => {
  try {
    if (!recipientId || !senderId) return;
    if (recipientId.toString() === senderId.toString()) return;

    const recipient = await User.findById(recipientId);

    if (!recipient) return;

    if (!Array.isArray(recipient.notifications)) {
      recipient.notifications = [];
    }

    const notification = {
      type: "collab",
      fromUser: senderId,
      message,
      read: false,
      createdAt: new Date(),
    };

    recipient.notifications.unshift(notification);
    recipient.notifications = recipient.notifications.slice(0, 50);

    await recipient.save();

    if (io) {
      io.to(recipientId.toString()).emit("new_notification", notification);
    }
  } catch (error) {
    console.log("Notification skipped:", error.message);
  }
};

exports.createCollabPost = async (req, res) => {
  try {
    const { title, type, description, skillsNeeded } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        message: "Title and description required",
      });
    }

    const collab = await CollabPost.create({
      creator: req.user._id,
      title,
      type,
      description,
      skillsNeeded,
    });

    const populated = await CollabPost.findById(collab._id).populate(
      "creator",
      "artistName username profileImage"
    );

    res.status(201).json(populated);
  } catch (error) {
    console.log("Create collab post error:", error.message);

    res.status(500).json({
      message: error.message,
    });
  }
};

exports.getCollabPosts = async (req, res) => {
  try {
    const collabs = await CollabPost.find({ status: "Open" })
      .populate("creator", "artistName username profileImage")
      .sort({ createdAt: -1 });

    res.json(collabs);
  } catch (error) {
    console.log("Get collab posts error:", error.message);

    res.status(500).json({
      message: error.message,
    });
  }
};

exports.createCollabRequest = async (req, res) => {
  try {
    const io = req.app.get("io");

    const { receiverId, projectTitle, projectType, description, budget } =
      req.body;

    if (!receiverId || !projectTitle || !description) {
      return res.status(400).json({
        message: "Receiver, project title, and description are required",
      });
    }

    if (receiverId.toString() === req.user._id.toString()) {
      return res.status(400).json({
        message: "You cannot send a collab request to yourself",
      });
    }

    const sender = await User.findById(req.user._id).select("artistName");
    const receiver = await User.findById(receiverId).select("artistName");

    if (!receiver) {
      return res.status(404).json({
        message: "Receiver not found",
      });
    }

    const request = await CollabRequest.create({
      sender: req.user._id,
      receiver: receiverId,
      projectTitle,
      projectType,
      description,
      budget,
    });

    const populatedRequest = await CollabRequest.findById(request._id)
      .populate("sender", "artistName username profileImage")
      .populate("receiver", "artistName username profileImage")
      .populate("conversation");

    await safeCreateNotification({
      recipientId: receiverId,
      senderId: req.user._id,
      message: `${sender?.artistName || "A creator"} sent you a collaboration request`,
      io,
    });

    if (io) {
      io.to(receiverId.toString()).emit(
        "collab_request_created",
        populatedRequest
      );
    }

    res.status(201).json(populatedRequest);
  } catch (error) {
    console.log("Create collab request error:", error.message);

    res.status(500).json({
      message: error.message,
    });
  }
};

exports.getMyCollabRequests = async (req, res) => {
  try {
    const requests = await CollabRequest.find({
      $or: [{ sender: req.user._id }, { receiver: req.user._id }],
    })
      .populate("sender", "artistName username profileImage")
      .populate("receiver", "artistName username profileImage")
      .populate("conversation")
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (error) {
    console.log("Get collab requests error:", error.message);

    res.status(500).json({
      message: error.message,
    });
  }
};

exports.respondToCollabRequest = async (req, res) => {
  try {
    const io = req.app.get("io");

    const { requestId } = req.params;
    const { status } = req.body;

    if (!["Accepted", "Declined"].includes(status)) {
      return res.status(400).json({
        message: "Status must be Accepted or Declined",
      });
    }

    const request = await CollabRequest.findById(requestId);

    if (!request) {
      return res.status(404).json({
        message: "Collab request not found",
      });
    }

    if (request.receiver.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "Only the receiver can respond to this request",
      });
    }

    const sender = await User.findById(request.sender).select(
      "artistName username profileImage"
    );

    const receiver = await User.findById(request.receiver).select(
      "artistName username profileImage"
    );

    request.status = status;

    if (status === "Accepted") {
      let conversation = await Conversation.findOne({
        members: {
          $all: [request.sender, request.receiver],
        },
      });

      if (!conversation) {
        conversation = await Conversation.create({
          members: [request.sender, request.receiver],
        });
      }

      request.conversation = conversation._id;
    }

    await request.save();

    const populatedRequest = await CollabRequest.findById(request._id)
      .populate("sender", "artistName username profileImage")
      .populate("receiver", "artistName username profileImage")
      .populate("conversation");

    await safeCreateNotification({
      recipientId: request.sender,
      senderId: req.user._id,
      message: `${receiver?.artistName || "A creator"} ${status.toLowerCase()} your collaboration request`,
      io,
    });

    if (io) {
      io.to(request.sender.toString()).emit(
        "collab_request_updated",
        populatedRequest
      );
    }

    res.json(populatedRequest);
  } catch (error) {
    console.log("Collab response error:", error.message);

    res.status(500).json({
      message: error.message,
    });
  }
};