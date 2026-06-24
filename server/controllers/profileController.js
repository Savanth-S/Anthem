const User = require("../models/User");

exports.getMyProfile = async (req, res) => {
  try {
    const userId = req.user._id || req.user;

    const user = await User.findById(userId).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

exports.updateMyProfile = async (req, res) => {
  try {
    const userId = req.user._id || req.user;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    user.artistName = req.body.artistName || user.artistName;
    user.username = req.body.username || user.username;
    user.bio = req.body.bio ?? user.bio;
    user.tagline = req.body.tagline ?? user.tagline;
    user.heroTitle = req.body.heroTitle ?? user.heroTitle;

    user.profileImage = req.body.profileImage ?? user.profileImage;
    user.bannerImage = req.body.bannerImage ?? user.bannerImage;
    user.backgroundVideo = req.body.backgroundVideo ?? user.backgroundVideo;

    user.skills = req.body.skills || user.skills;

    user.socialLinks = {
      instagram: req.body.instagram ?? user.socialLinks?.instagram ?? "",
      youtube: req.body.youtube ?? user.socialLinks?.youtube ?? "",
      website: req.body.website ?? user.socialLinks?.website ?? "",
    };

    user.theme = {
      primary: req.body.primary ?? user.theme?.primary ?? "#971b20",
      accent: req.body.accent ?? user.theme?.accent ?? "#f5f1e8",
      background: req.body.background ?? user.theme?.background ?? "#050505",
      card: req.body.card ?? user.theme?.card ?? "#111111",
      mood: req.body.mood ?? user.theme?.mood ?? "Vampire Royalty",
      font: req.body.font ?? user.theme?.font ?? "cinematic",
    };

    user.world = {
      layout: req.body.layout ?? user.world?.layout ?? "cinematic",
      introText: req.body.introText ?? user.world?.introText ?? "",
      featuredQuote:
        req.body.featuredQuote ?? user.world?.featuredQuote ?? "",
      sections: req.body.sections ?? user.world?.sections ?? [],
    };

    if (req.body.uploads) {
      user.uploads = req.body.uploads;
    }

    const updatedUser = await user.save();

    res.json({
      message: "Profile updated",
      user: updatedUser,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

exports.getPublicProfile = async (req, res) => {
  try {
    const user = await User.findOne({
      username: req.params.username,
    }).select("-password -email");

    if (!user) {
      return res.status(404).json({
        message: "Artist not found",
      });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
exports.getCreators = async (req, res) => {
  try {
    const creators = await User.find()
      .select(
        "artistName username bio tagline heroTitle profileImage bannerImage backgroundVideo skills uploads theme world createdAt"
      )
      .sort({ createdAt: -1 });

    const enrichedCreators = creators.map((creator) => {
      const musicCount = creator.uploads?.music?.length || 0;
      const videoCount = creator.uploads?.videos?.length || 0;
      const imageCount = creator.uploads?.images?.length || 0;

      return {
        ...creator.toObject(),
        stats: {
          musicCount,
          videoCount,
          imageCount,
          totalUploads:
            musicCount +
            videoCount +
            imageCount,
        },
      };
    });

    res.json(enrichedCreators);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};