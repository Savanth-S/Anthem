const Post = require("../models/Post");
const User = require("../models/User");

const shapePost = (post, currentUserId) => {
  const plainPost = post.toObject();

  return {
    ...plainPost,
    isOwner:
      plainPost.creator?._id?.toString() ===
      currentUserId?.toString(),
  };
};

const populatePost = async (
  postId,
  currentUserId
) => {
  const post = await Post.findById(postId)
    .populate(
      "creator",
      "artistName username profileImage"
    )
    .populate(
      "comments.user",
      "artistName username profileImage"
    );

  if (!post) return null;

  return shapePost(
    post,
    currentUserId
  );
};

const createNotification = async ({
  recipientId,
  sender,
  type,
  message,
  postId = null,
  io,
}) => {
  try {
    if (
      recipientId.toString() ===
      sender._id.toString()
    ) {
      return;
    }

    const recipient =
      await User.findById(recipientId);

    if (!recipient) return;

    const notification = {
      type,
      fromUser: sender._id,
      post: postId,
      message,
      read: false,
      createdAt: new Date(),
    };

    recipient.notifications.unshift(
      notification
    );

    recipient.notifications =
      recipient.notifications.slice(0, 50);

    await recipient.save();

    io.to(recipientId.toString()).emit(
      "new_notification",
      notification
    );
  } catch (error) {
    console.log(
      "Notification error:",
      error.message
    );
  }
};

exports.createPost = async (
  req,
  res
) => {
  try {
    const io = req.app.get("io");

    const {
      title,
      caption,
      mediaUrl,
      mediaType,
    } = req.body;

    if (
      !title ||
      !mediaUrl ||
      !mediaType
    ) {
      return res.status(400).json({
        message:
          "Title, media URL, and media type are required",
      });
    }

    const existingPost =
      await Post.findOne({
        creator: req.user._id,
        mediaUrl,
      });

    if (existingPost) {
      const populatedExisting =
        await populatePost(
          existingPost._id,
          req.user._id
        );

      return res
        .status(200)
        .json(populatedExisting);
    }

    const post = await Post.create({
      creator: req.user._id,
      title,
      caption,
      mediaUrl,
      mediaType,
    });

    const populatedPost =
      await populatePost(
        post._id,
        req.user._id
      );

    io.emit(
      "post_created",
      populatedPost
    );

    res
      .status(201)
      .json(populatedPost);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

exports.getPosts = async (
  req,
  res
) => {
  try {
    const posts = await Post.find()
      .populate(
        "creator",
        "artistName username profileImage"
      )
      .populate(
        "comments.user",
        "artistName username profileImage"
      )
      .sort({ createdAt: -1 });

    const shapedPosts = posts.map(
      (post) =>
        shapePost(
          post,
          req.user._id
        )
    );

    res.json(shapedPosts);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

exports.likePost = async (
  req,
  res
) => {
  try {
    const io = req.app.get("io");

    const post =
      await Post.findById(
        req.params.id
      ).populate(
        "creator",
        "artistName username"
      );

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    const userId = req.user._id;

    const alreadyLiked =
      post.likes.some(
        (id) =>
          id.toString() ===
          userId.toString()
      );

    if (alreadyLiked) {
      post.likes = post.likes.filter(
        (id) =>
          id.toString() !==
          userId.toString()
      );
    } else {
      post.likes.push(userId);

      await createNotification({
        recipientId:
          post.creator._id,
        sender: req.user,
        type: "like",
        message: `${req.user.artistName} liked your post`,
        postId: post._id,
        io,
      });
    }

    await post.save();

    const populatedPost =
      await populatePost(
        post._id,
        req.user._id
      );

    io.emit(
      "post_updated",
      populatedPost
    );

    res.json(populatedPost);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

exports.addComment = async (
  req,
  res
) => {
  try {
    const io = req.app.get("io");

    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        message:
          "Comment cannot be empty",
      });
    }

    const post =
      await Post.findById(
        req.params.id
      ).populate(
        "creator",
        "artistName username"
      );

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    post.comments.push({
      user: req.user._id,
      text: text.trim(),
    });

    await post.save();

    await createNotification({
      recipientId:
        post.creator._id,
      sender: req.user,
      type: "comment",
      message: `${req.user.artistName} commented on your post`,
      postId: post._id,
      io,
    });

    const populatedPost =
      await populatePost(
        post._id,
        req.user._id
      );

    io.emit(
      "post_updated",
      populatedPost
    );

    res
      .status(201)
      .json(populatedPost);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

exports.deleteComment = async (
  req,
  res
) => {
  try {
    const io = req.app.get("io");

    const {
      postId,
      commentId,
    } = req.params;

    const post =
      await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    const comment =
      post.comments.id(commentId);

    if (!comment) {
      return res.status(404).json({
        message:
          "Comment not found",
      });
    }

    const isCommentOwner =
      comment.user.toString() ===
      req.user._id.toString();

    const isPostOwner =
      post.creator.toString() ===
      req.user._id.toString();

    if (
      !isCommentOwner &&
      !isPostOwner
    ) {
      return res.status(403).json({
        message:
          "You are not allowed to delete this comment",
      });
    }

    post.comments =
      post.comments.filter(
        (item) =>
          item._id.toString() !==
          commentId.toString()
      );

    await post.save();

    const populatedPost =
      await populatePost(
        post._id,
        req.user._id
      );

    io.emit(
      "post_updated",
      populatedPost
    );

    res.json(populatedPost);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

exports.deletePostByMediaUrl =
  async (req, res) => {
    try {
      const io =
        req.app.get("io");

      const { mediaUrl } =
        req.body;

      if (!mediaUrl) {
        return res.status(400).json({
          message:
            "Media URL required",
        });
      }

      const postsToDelete =
        await Post.find({
          creator: req.user._id,
          mediaUrl,
        });

      const deletedIds =
        postsToDelete.map(
          (post) =>
            post._id.toString()
        );

      await Post.deleteMany({
        creator: req.user._id,
        mediaUrl,
      });

      io.emit(
        "posts_deleted",
        deletedIds
      );

      res.json({
        message:
          "Published post removed from Explore",
        deletedCount:
          deletedIds.length,
      });
    } catch (error) {
      res.status(500).json({
        message: error.message,
      });
    }
  };

exports.deletePost = async (
  req,
  res
) => {
  try {
    const io = req.app.get("io");

    const post =
      await Post.findById(
        req.params.id
      );

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    if (
      post.creator.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        message: "Unauthorized",
      });
    }

    await Post.findByIdAndDelete(
      req.params.id
    );

    io.emit(
      "post_deleted",
      req.params.id
    );

    res.json({
      message: "Post deleted",
      deletedPostId:
        req.params.id,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};