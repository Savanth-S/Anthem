const User = require("../models/User");

exports.getMyNotifications = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate("notifications.fromUser", "artistName username profileImage")
      .populate("notifications.post", "title mediaType mediaUrl");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.json(user.notifications || []);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

exports.markNotificationsRead = async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, {
      $set: {
        "notifications.$[].read": true,
      },
    });

    res.json({
      message: "Notifications marked as read",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

exports.clearNotifications = async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, {
      notifications: [],
    });

    res.json({
      message: "Notifications cleared",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};