const Conversation = require("../models/Conversation");

const Message = require("../models/Message");

const User = require("../models/User");

const populateConversation = async (
  conversationId
) => {
  return await Conversation.findById(
    conversationId
  )
    .populate(
      "members",
      "artistName username profileImage bio"
    )
    .populate({
      path: "lastMessage",
      populate: {
        path: "sender",
        select:
          "artistName username profileImage",
      },
    });
};

/*
  SEARCH CREATORS
*/

exports.searchCreators = async (
  req,
  res
) => {
  try {
    const query =
      req.query.query || "";

    const creators =
      await User.find({
        _id: {
          $ne: req.user._id,
        },

        $or: [
          {
            artistName: {
              $regex: query,
              $options: "i",
            },
          },

          {
            username: {
              $regex: query,
              $options: "i",
            },
          },

          {
            bio: {
              $regex: query,
              $options: "i",
            },
          },
        ],
      })
        .select(
          "artistName username profileImage bio"
        )
        .limit(12);

    res.json(creators);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

/*
  START CONVERSATION
*/

exports.startConversation =
  async (req, res) => {
    try {
      const senderId =
        req.user._id;

      const { receiverId } =
        req.body;

      if (!receiverId) {
        return res.status(400).json({
          message:
            "Receiver required",
        });
      }

      if (
        senderId.toString() ===
        receiverId.toString()
      ) {
        return res.status(400).json({
          message:
            "Cannot message yourself",
        });
      }

      const receiver =
        await User.findById(
          receiverId
        );

      if (!receiver) {
        return res.status(404).json({
          message:
            "Receiver not found",
        });
      }

      let conversation =
        await Conversation.findOne({
          members: {
            $all: [
              senderId,
              receiverId,
            ],
          },
        });

      if (!conversation) {
        conversation =
          await Conversation.create({
            members: [
              senderId,
              receiverId,
            ],
          });
      }

      const populatedConversation =
        await populateConversation(
          conversation._id
        );

      res.json(
        populatedConversation
      );
    } catch (error) {
      res.status(500).json({
        message: error.message,
      });
    }
  };

exports.getConversations =
  async (req, res) => {
    try {
      const userId =
        req.user._id;

      const conversations =
        await Conversation.find({
          members: userId,
        })
          .populate(
            "members",
            "artistName username profileImage bio"
          )
          .populate({
            path: "lastMessage",
            populate: {
              path: "sender",
              select:
                "artistName username profileImage",
            },
          })
          .sort({
            updatedAt: -1,
          });

      res.json(conversations);
    } catch (error) {
      res.status(500).json({
        message: error.message,
      });
    }
  };

exports.getMessages = async (
  req,
  res
) => {
  try {
    const {
      conversationId,
    } = req.params;

    const messages =
      await Message.find({
        conversation:
          conversationId,
      })
        .populate(
          "sender",
          "artistName username profileImage"
        )
        .populate(
          "receiver",
          "artistName username profileImage"
        )
        .sort({
          createdAt: 1,
        });

    res.json(messages);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

exports.sendMessage =
  async (req, res) => {
    try {
      const senderId =
        req.user._id;

      const {
        receiverId,
        text,
      } = req.body;

      if (
        !receiverId ||
        !text
      ) {
        return res.status(400).json({
          message:
            "Receiver and text required",
        });
      }

      const receiver =
        await User.findById(
          receiverId
        );

      if (!receiver) {
        return res.status(404).json({
          message:
            "Receiver not found",
        });
      }

      let conversation =
        await Conversation.findOne({
          members: {
            $all: [
              senderId,
              receiverId,
            ],
          },
        });

      if (!conversation) {
        conversation =
          await Conversation.create({
            members: [
              senderId,
              receiverId,
            ],
          });
      }

      const message =
        await Message.create({
          conversation:
            conversation._id,

          sender: senderId,

          receiver: receiverId,

          text: text.trim(),
        });

      conversation.lastMessage =
        message._id;

      await conversation.save();

      const populatedMessage =
        await Message.findById(
          message._id
        )
          .populate(
            "sender",
            "artistName username profileImage"
          )
          .populate(
            "receiver",
            "artistName username profileImage"
          );

      const populatedConversation =
        await populateConversation(
          conversation._id
        );

      const io =
        req.app.get("io");

      io.to(
        receiverId.toString()
      ).emit(
        "new_message",
        populatedMessage
      );

      io.to(
        conversation._id.toString()
      ).emit(
        "conversation_updated",
        populatedConversation
      );

      io.to(
        receiverId.toString()
      ).emit(
        "conversation_updated",
        populatedConversation
      );

      res.status(201).json({
        message:
          populatedMessage,

        conversation:
          populatedConversation,
      });
    } catch (error) {
      res.status(500).json({
        message: error.message,
      });
    }
  };