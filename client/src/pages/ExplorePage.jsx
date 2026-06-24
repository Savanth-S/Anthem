import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

import {
  Heart,
  MessageCircle,
  Play,
  Pause,
  TrendingUp,
  Send,
  Trash2,
  Crown,
  Sparkles,
  Search,
  ArrowUpRight,
  Radio,
} from "lucide-react";

import { Link } from "react-router-dom";
import { io } from "socket.io-client";

import PageShell from "../components/layout/PageShell";

import {
  getPosts,
  likePost,
  addComment,
  deleteComment,
  deletePost,
} from "../services/postService";

import { getCreators } from "../services/profileService";

import { useMusicPlayer } from "../context/MusicPlayerContext";

const SOCKET_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const socket = io(SOCKET_URL, {
  withCredentials: true,
});

function ExplorePage() {
  const [posts, setPosts] = useState([]);
  const [creators, setCreators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentInputs, setCommentInputs] = useState({});
  const [searchTerm, setSearchTerm] = useState("");

  const { playTrack, currentTrack, isPlaying } = useMusicPlayer();

  const savedUser = JSON.parse(localStorage.getItem("anthemUser"));

  const currentUserId =
    savedUser?.user?._id ||
    savedUser?.user?.id ||
    savedUser?._id ||
    savedUser?.id;

  const loadData = async () => {
    try {
      const [postsData, creatorsData] = await Promise.all([
        getPosts(),
        getCreators(),
      ]);

      setPosts(postsData);
      setCreators(creatorsData);
    } catch {
      alert("Failed to load explore");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    socket.on("post_created", (newPost) => {
      setPosts((prev) => {
        const exists = prev.some((post) => post._id === newPost._id);
        if (exists) return prev;
        return [newPost, ...prev];
      });
    });

    socket.on("post_updated", (updatedPost) => {
      setPosts((prev) =>
        prev.map((post) => (post._id === updatedPost._id ? updatedPost : post))
      );
    });

    socket.on("post_deleted", (deletedPostId) => {
      setPosts((prev) => prev.filter((post) => post._id !== deletedPostId));
    });

    socket.on("posts_deleted", (deletedIds) => {
      setPosts((prev) =>
        prev.filter((post) => !deletedIds.includes(post._id))
      );
    });

    return () => {
      socket.off("post_created");
      socket.off("post_updated");
      socket.off("post_deleted");
      socket.off("posts_deleted");
    };
  }, []);

  const filteredCreators = useMemo(() => {
    const query = searchTerm.toLowerCase().trim();

    if (!query) return creators;

    return creators.filter((creator) => {
      return (
        creator.artistName?.toLowerCase().includes(query) ||
        creator.username?.toLowerCase().includes(query) ||
        creator.bio?.toLowerCase().includes(query) ||
        creator.tagline?.toLowerCase().includes(query) ||
        creator.skills?.join(" ").toLowerCase().includes(query)
      );
    });
  }, [creators, searchTerm]);

  const filteredPosts = useMemo(() => {
    const query = searchTerm.toLowerCase().trim();

    if (!query) return posts;

    return posts.filter((post) => {
      return (
        post.title?.toLowerCase().includes(query) ||
        post.caption?.toLowerCase().includes(query) ||
        post.creator?.artistName?.toLowerCase().includes(query) ||
        post.creator?.username?.toLowerCase().includes(query) ||
        post.mediaType?.toLowerCase().includes(query)
      );
    });
  }, [posts, searchTerm]);

  const handleLike = async (postId) => {
    try {
      await likePost(postId);
    } catch {
      alert("Failed to like post");
    }
  };

  const handleCommentSubmit = async (postId) => {
    const text = commentInputs[postId];

    if (!text?.trim()) return;

    try {
      await addComment(postId, text);

      setCommentInputs((prev) => ({
        ...prev,
        [postId]: "",
      }));
    } catch {
      alert("Failed to add comment");
    }
  };

  const handleDeleteComment = async (postId, commentId) => {
    try {
      await deleteComment(postId, commentId);
    } catch {
      alert("Failed to delete comment");
    }
  };

  const handleDeletePost = async (postId) => {
    const confirmDelete = window.confirm(
      "Delete this post from Explore permanently?"
    );

    if (!confirmDelete) return;

    try {
      await deletePost(postId);
    } catch {
      alert("Failed to delete post");
    }
  };

  const handlePlayPost = (post) => {
    playTrack({
      title: post.title,
      url: post.mediaUrl,
      artistName: post.creator?.artistName || "Anthem Artist",
    });
  };

  return (
    <PageShell>
      <div className="mx-auto max-w-[1550px] pb-24">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-3">
            <Radio size={14} className="text-[#a8171f]" />

            <p className="text-xs uppercase tracking-[0.7em] text-[#a8171f]">
              Live Creator Society
            </p>
          </div>

          <h1 className="anthem-title mt-5 text-[18vw] leading-[0.78] tracking-[-0.08em] sm:text-[12vw] lg:text-[8vw]">
            EXPLORE
            <span className="block text-[#8f171b]">CREATORS</span>
          </h1>

          <p className="mt-7 max-w-3xl text-lg leading-relaxed text-white/55">
            Discover uploaded music, visuals, videos, artist worlds, and
            underground creators from the Anthem society in real time.
          </p>

          <div className="mt-8 max-w-3xl">
            <div className="flex items-center gap-4 rounded-full border border-white/10 bg-white/[0.03] px-6 py-4 backdrop-blur-xl transition focus-within:border-[#8f171b]">
              <Search size={20} className="text-[#a8171f]" />

              <input
                type="text"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search artists, music, visuals, creators..."
                className="w-full bg-transparent text-white outline-none placeholder:text-white/25"
              />
            </div>

            {searchTerm && (
              <p className="mt-3 text-sm text-white/35">
                Showing {filteredCreators.length} creator(s) and{" "}
                {filteredPosts.length} post(s) for “{searchTerm}”.
              </p>
            )}
          </div>
        </motion.div>

        <section className="mt-16">
          <div className="mb-7 flex items-center justify-between gap-5">
            <div className="flex items-center gap-3">
              <Sparkles className="text-[#a8171f]" />
              <h2 className="anthem-title text-5xl">DISCOVER ARTISTS</h2>
            </div>

            <p className="hidden text-xs uppercase tracking-[0.35em] text-white/30 md:block">
              {filteredCreators.length} worlds found
            </p>
          </div>

          {filteredCreators.length === 0 ? (
            <div className="luxury-panel rounded-[2rem] p-8">
              <h2 className="anthem-title text-5xl text-[#8f171b]">
                NO ARTISTS FOUND
              </h2>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {filteredCreators.slice(0, 8).map((creator, index) => {
                const primary = creator.theme?.primary || "#971b20";

                return (
                  <motion.article
                    key={creator._id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.04 }}
                    whileHover={{ y: -4 }}
                    className="group rounded-[1.75rem] border border-white/10 bg-white/[0.025] p-5 backdrop-blur-xl transition hover:border-[#8f171b]/50 hover:bg-white/[0.04]"
                  >
                    <div className="flex items-start gap-4">
                      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-black">
                        {creator.profileImage ? (
                          <img
                            src={creator.profileImage}
                            alt={creator.artistName}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="grid h-full place-items-center bg-[#111]">
                            <Crown style={{ color: primary }} />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="anthem-title truncate text-4xl tracking-[-0.06em]">
                          {creator.artistName}
                        </h3>

                        <p className="mt-1 truncate text-xs uppercase tracking-[0.25em] text-white/30">
                          @{creator.username}
                        </p>
                      </div>
                    </div>

                    <p className="mt-5 line-clamp-3 min-h-[4rem] text-sm leading-relaxed text-white/45">
                      {creator.bio ||
                        creator.tagline ||
                        "A creator world being built inside Anthem."}
                    </p>

                    <div className="mt-5 flex items-center justify-between">
                      <span className="text-xs uppercase tracking-[0.25em] text-white/25">
                        {creator.stats?.totalUploads || 0} uploads
                      </span>

                      <Link
                        to={`/artist/${creator.username}`}
                        className="flex items-center gap-2 rounded-full border border-[#8f171b]/40 bg-[#8f171b]/10 px-4 py-2 text-[10px] uppercase tracking-[0.25em] text-white/70 transition hover:bg-[#8f171b]/25 hover:text-white"
                      >
                        Enter
                        <ArrowUpRight size={13} />
                      </Link>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </section>

        <section className="mt-20 grid gap-5 lg:grid-cols-[1fr_360px]">
          <div className="grid gap-5">
            {loading ? (
              <div className="luxury-panel rounded-[2rem] p-8">
                <h2 className="anthem-title text-5xl text-[#8f171b]">
                  LOADING FEED
                </h2>
              </div>
            ) : filteredPosts.length === 0 ? (
              <div className="luxury-panel rounded-[2rem] p-8">
                <h2 className="anthem-title text-5xl">NO POSTS YET</h2>

                <p className="mt-3 text-white/40">
                  Your uploads are saved to your artist page first. Go to Setup
                  → Music Library → Publish to send them to Discover.
                </p>
              </div>
            ) : (
              <AnimatePresence>
                {filteredPosts.map((post, index) => {
                  const postIsPlaying =
                    currentTrack?.url === post.mediaUrl && isPlaying;

                  const isPostOwner =
                    post.isOwner === true ||
                    String(post.creator?._id) === String(currentUserId);

                  return (
                    <motion.article
                      key={post._id}
                      layout
                      initial={{ opacity: 0, y: 24 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ delay: index * 0.03 }}
                      className="luxury-panel overflow-hidden rounded-[2rem]"
                    >
                      <div className="grid md:grid-cols-[330px_1fr]">
                        <div className="relative min-h-72 bg-[radial-gradient(circle_at_center,rgba(151,27,32,.5),rgba(0,0,0,.85)_65%)]">
                          {post.mediaType === "image" && (
                            <img
                              src={post.mediaUrl}
                              alt={post.title}
                              className="h-full w-full object-cover"
                            />
                          )}

                          {post.mediaType === "video" && (
                            <video
                              src={post.mediaUrl}
                              controls
                              className="h-full w-full object-cover"
                            />
                          )}

                          {post.mediaType === "audio" && (
                            <button
                              type="button"
                              onClick={() => handlePlayPost(post)}
                              className="grid h-full w-full place-items-center"
                            >
                              <div className="flex flex-col items-center">
                                <div className="flex h-24 w-24 items-center justify-center rounded-full border border-white/10 bg-white/5 backdrop-blur-xl transition hover:scale-105">
                                  {postIsPlaying ? (
                                    <Pause size={42} />
                                  ) : (
                                    <Play fill="white" size={44} />
                                  )}
                                </div>

                                <p className="mt-5 text-xs uppercase tracking-[0.35em] text-white/45">
                                  {postIsPlaying
                                    ? "Now Playing"
                                    : "Play In Global Player"}
                                </p>
                              </div>
                            </button>
                          )}
                        </div>

                        <div className="flex flex-col justify-between p-7">
                          <div>
                            <div className="flex items-start justify-between gap-4">
                              <div>
                                <p className="text-xs uppercase tracking-[0.35em] text-[#a8171f]">
                                  {post.mediaType}
                                </p>

                                <h2 className="anthem-title mt-4 text-6xl tracking-[-0.06em]">
                                  {post.title}
                                </h2>
                              </div>

                              {isPostOwner && (
                                <button
                                  type="button"
                                  onClick={() => handleDeletePost(post._id)}
                                  className="rounded-full border border-[#8f171b]/40 bg-[#8f171b]/10 px-4 py-3 text-[10px] uppercase tracking-[0.25em] text-white/55 transition hover:bg-[#8f171b]/25 hover:text-white"
                                >
                                  Delete Post
                                </button>
                              )}
                            </div>

                            <p className="mt-3 text-white/45">
                              by {post.creator?.artistName || "Unknown Artist"}
                            </p>

                            {post.caption && (
                              <p className="mt-5 max-w-2xl text-white/45">
                                {post.caption}
                              </p>
                            )}

                            {post.mediaType === "audio" && (
                              <button
                                type="button"
                                onClick={() => handlePlayPost(post)}
                                className="mt-5 rounded-full border border-[#971b20]/40 bg-[#971b20]/15 px-6 py-4 text-xs uppercase tracking-[0.3em] text-white transition hover:bg-[#971b20]/25"
                              >
                                {postIsPlaying
                                  ? "Playing In Global Player"
                                  : "Play In Global Player"}
                              </button>
                            )}
                          </div>

                          <div className="mt-8">
                            <div className="flex gap-5 text-sm text-white/45">
                              <button
                                type="button"
                                onClick={() => handleLike(post._id)}
                                className="flex items-center gap-2 transition hover:text-white"
                              >
                                <Heart size={18} />
                                {post.likes?.length || 0}
                              </button>

                              <span className="flex items-center gap-2">
                                <MessageCircle size={18} />
                                {post.comments?.length || 0}
                              </span>
                            </div>

                            <div className="mt-8">
                              <div className="flex gap-3">
                                <input
                                  type="text"
                                  placeholder="Enter your thoughts..."
                                  value={commentInputs[post._id] || ""}
                                  onChange={(event) =>
                                    setCommentInputs((prev) => ({
                                      ...prev,
                                      [post._id]: event.target.value,
                                    }))
                                  }
                                  onKeyDown={(event) => {
                                    if (event.key === "Enter") {
                                      handleCommentSubmit(post._id);
                                    }
                                  }}
                                  className="flex-1 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 text-white outline-none transition placeholder:text-white/25 focus:border-[#8f171b]"
                                />

                                <button
                                  type="button"
                                  onClick={() => handleCommentSubmit(post._id)}
                                  className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#8f171b]/40 bg-[#8f171b]/10 text-[#d53a43] transition hover:bg-[#8f171b]/20"
                                >
                                  <Send size={18} />
                                </button>
                              </div>

                              <AnimatePresence>
                                <div className="mt-6 space-y-4">
                                  {post.comments?.map((comment) => (
                                    <motion.div
                                      key={comment._id}
                                      initial={{ opacity: 0, y: 10 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      exit={{ opacity: 0 }}
                                      className="rounded-2xl border border-white/5 bg-white/[0.03] p-4"
                                    >
                                      <div className="flex items-start justify-between gap-4">
                                        <div>
                                          <p className="text-sm uppercase tracking-[0.25em] text-[#a8171f]">
                                            {comment.user?.artistName ||
                                              "Artist"}
                                          </p>

                                          <p className="mt-2 text-sm leading-relaxed text-white/60">
                                            {comment.text}
                                          </p>
                                        </div>

                                        {(comment.user?._id === currentUserId ||
                                          post.isOwner === true ||
                                          String(post.creator?._id) ===
                                            String(currentUserId)) && (
                                          <button
                                            type="button"
                                            onClick={() =>
                                              handleDeleteComment(
                                                post._id,
                                                comment._id
                                              )
                                            }
                                            className="text-white/25 transition hover:text-[#d53a43]"
                                          >
                                            <Trash2 size={16} />
                                          </button>
                                        )}
                                      </div>
                                    </motion.div>
                                  ))}
                                </div>
                              </AnimatePresence>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            )}
          </div>

          <aside className="luxury-panel h-fit rounded-[2rem] p-6">
            <div className="mb-6 flex items-center gap-3">
              <TrendingUp className="text-[#a8171f]" />
              <h2 className="anthem-title text-4xl">TRENDING</h2>
            </div>

            {filteredCreators.slice(0, 5).map((creator, index) => (
              <Link
                key={creator._id}
                to={`/artist/${creator.username}`}
                className="flex items-center justify-between border-t border-white/10 py-5 transition hover:translate-x-1"
              >
                <div>
                  <p className="text-white/75">{creator.artistName}</p>

                  <p className="mt-1 text-xs uppercase tracking-[0.2em] text-white/25">
                    {creator.stats?.totalUploads || 0} uploads
                  </p>
                </div>

                <span className="text-xs uppercase tracking-[0.3em] text-white/30">
                  0{index + 1}
                </span>
              </Link>
            ))}
          </aside>
        </section>
      </div>
    </PageShell>
  );
}

export default ExplorePage;