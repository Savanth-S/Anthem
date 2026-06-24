import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Music,
  Image,
  Video,
  MessageCircle,
  ShoppingBag,
  Users,
  ArrowUpRight,
  Crown,
  Heart,
} from "lucide-react";

import PageShell from "../components/layout/PageShell";
import LuxuryButton from "../components/ui/LuxuryButton";
import { useAuth } from "../context/AuthContext";

import { getMyProfile } from "../services/profileService";
import { getPosts } from "../services/postService";
import { getCollabs } from "../services/collabService";
import { getListings } from "../services/listingService";
import { getConversations } from "../services/messageService";

function DashboardPage() {
  const { user } = useAuth();

  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [collabs, setCollabs] = useState([]);
  const [listings, setListings] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);

  const artistName = profile?.artistName || user?.user?.artistName || "Artist";
  const username = profile?.username || user?.user?.username || "artist";

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [profileData, postsData, collabsData, listingsData, conversationsData] =
          await Promise.all([
            getMyProfile(),
            getPosts(),
            getCollabs(),
            getListings(),
            getConversations(),
          ]);

        setProfile(profileData);
        setPosts(postsData);
        setCollabs(collabsData);
        setListings(listingsData);
        setConversations(conversationsData);
      } catch {
        alert("Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const myPosts = useMemo(() => {
    if (!profile?._id) return [];

    return posts.filter((post) => post.creator?._id === profile._id);
  }, [posts, profile]);

  const myListings = useMemo(() => {
    if (!profile?._id) return [];

    return listings.filter((listing) => listing.seller?._id === profile._id);
  }, [listings, profile]);

  const myCollabs = useMemo(() => {
    if (!profile?._id) return [];

    return collabs.filter((collab) => collab.creator?._id === profile._id);
  }, [collabs, profile]);

  const totalLikes = myPosts.reduce(
    (sum, post) => sum + (post.likes?.length || 0),
    0
  );

  const totalComments = myPosts.reduce(
    (sum, post) => sum + (post.comments?.length || 0),
    0
  );

  const musicCount = profile?.uploads?.music?.length || 0;
  const videoCount = profile?.uploads?.videos?.length || 0;
  const imageCount = profile?.uploads?.images?.length || 0;
  const totalUploads = musicCount + videoCount + imageCount;

  const stats = [
    { label: "Uploads", value: totalUploads },
    { label: "Posts", value: myPosts.length },
    { label: "Likes", value: totalLikes },
    { label: "Comments", value: totalComments },
  ];

  const actions = [
    { title: "Customize World", icon: Crown, to: "/setup" },
    { title: "Messages", icon: MessageCircle, to: "/messages" },
    { title: "Marketplace", icon: ShoppingBag, to: "/market" },
    { title: "Collaborations", icon: Users, to: "/collab" },
    { title: "Discover", icon: Heart, to: "/explore" },
    { title: "Artist Page", icon: ArrowUpRight, to: `/artist/${username}` },
  ];

  if (loading) {
    return (
      <PageShell>
        <div className="grid min-h-[70vh] place-items-center">
          <h1 className="anthem-title text-6xl text-[#8f171b]">
            LOADING COMMAND ROOM
          </h1>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <div className="mx-auto max-w-[1500px] pb-20">
        <section className="grid min-h-[72vh] items-center gap-10 lg:grid-cols-[1.15fr_.85fr]">
          <motion.div initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }}>
            <p className="mb-4 text-xs uppercase tracking-[0.7em] text-[#a8171f]">
              Artist Command Room
            </p>

            <h1 className="anthem-title max-w-5xl text-[19vw] leading-[0.78] tracking-[-0.08em] sm:text-[13vw] lg:text-[8.5vw]">
              WELCOME
              <span className="block text-[#8f171b]">{artistName}</span>
            </h1>

            <p className="mt-7 max-w-3xl text-lg leading-relaxed text-white/55 md:text-xl">
              Your live creator dashboard. Manage uploads, posts, collabs,
              listings, messages, and your public artist world.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <LuxuryButton to="/setup">Customize World</LuxuryButton>
              <LuxuryButton to={`/artist/${username}`} variant="secondary">
                View Artist Page
              </LuxuryButton>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="luxury-panel blood-glow overflow-hidden rounded-[2rem]"
          >
            <div className="relative h-80">
              {profile?.backgroundVideo ? (
                <video
                  src={profile.backgroundVideo}
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="h-full w-full object-cover"
                />
              ) : profile?.bannerImage ? (
                <img
                  src={profile.bannerImage}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="h-full bg-[radial-gradient(circle_at_center,rgba(151,27,32,.45),rgba(0,0,0,.8)_60%)]" />
              )}

              <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black" />
            </div>

            <div className="p-6">
              <p className="text-xs uppercase tracking-[0.4em] text-white/35">
                Current Identity
              </p>

              <h2 className="anthem-title mt-2 text-5xl uppercase">
                {artistName}
              </h2>

              <p className="mt-4 text-sm leading-relaxed text-white/45">
                {profile?.tagline ||
                  profile?.bio ||
                  "Customize your artist world and begin publishing your work."}
              </p>
            </div>
          </motion.div>
        </section>

        <section className="grid gap-4 md:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="luxury-panel rounded-[1.5rem] p-6">
              <p className="text-xs uppercase tracking-[0.35em] text-white/35">
                {stat.label}
              </p>
              <h3 className="anthem-title mt-3 text-5xl">{stat.value}</h3>
            </div>
          ))}
        </section>

        <section className="mt-6 grid gap-4 md:grid-cols-3">
          <MiniPanel icon={Music} title="Music" value={musicCount} />
          <MiniPanel icon={Video} title="Videos" value={videoCount} />
          <MiniPanel icon={Image} title="Images" value={imageCount} />
          <MiniPanel icon={ShoppingBag} title="Listings" value={myListings.length} />
          <MiniPanel icon={Users} title="Collabs" value={myCollabs.length} />
          <MiniPanel icon={MessageCircle} title="Conversations" value={conversations.length} />
        </section>

        <section className="mt-6 grid gap-5 lg:grid-cols-[1fr_420px]">
          <div className="luxury-panel rounded-[2rem] p-6">
            <h2 className="anthem-title mb-6 text-5xl">RECENT POSTS</h2>

            {myPosts.length === 0 ? (
              <p className="text-white/40">
                No posts yet. Publish uploads from your world builder.
              </p>
            ) : (
              <div className="space-y-3">
                {myPosts.slice(0, 4).map((post) => (
                  <div
                    key={post._id}
                    className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-4"
                  >
                    <div>
                      <p className="font-medium text-white/75">{post.title}</p>
                      <p className="mt-1 text-xs uppercase tracking-[0.25em] text-white/30">
                        {post.mediaType}
                      </p>
                    </div>

                    <div className="text-right text-sm text-white/40">
                      <p>{post.likes?.length || 0} likes</p>
                      <p>{post.comments?.length || 0} comments</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <aside className="grid gap-5">
            <div className="luxury-panel rounded-[2rem] p-6">
              <h2 className="anthem-title mb-5 text-4xl">QUICK ACTIONS</h2>

              <div className="grid gap-3">
                {actions.map((item) => {
                  const Icon = item.icon;

                  return (
                    <LuxuryButton key={item.title} to={item.to} variant="secondary">
                      <span className="flex items-center gap-3">
                        <Icon size={17} />
                        {item.title}
                      </span>
                    </LuxuryButton>
                  );
                })}
              </div>
            </div>

            <div className="luxury-panel rounded-[2rem] p-6">
              <h2 className="anthem-title mb-5 text-4xl">LIVE SUMMARY</h2>

              <p className="text-sm leading-relaxed text-white/45">
                You currently have {totalUploads} uploaded assets, {myPosts.length} feed
                posts, {myListings.length} marketplace listings, {myCollabs.length} collab
                requests, and {conversations.length} message conversations.
              </p>
            </div>
          </aside>
        </section>
      </div>
    </PageShell>
  );
}

function MiniPanel({ icon: Icon, title, value }) {
  return (
    <div className="luxury-panel rounded-[1.5rem] p-6">
      <Icon className="mb-7 text-[#a8171f]" size={28} />
      <p className="text-xs uppercase tracking-[0.35em] text-white/35">
        {title}
      </p>
      <h3 className="anthem-title mt-3 text-5xl">{value}</h3>
    </div>
  );
}

export default DashboardPage;