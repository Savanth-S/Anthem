import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";

import {
  Globe,
  Play,
  Pause,
  MessageCircle,
  Image as ImageIcon,
  Video,
  Music,
  Crown,
  X,
  Send,
  Handshake,
} from "lucide-react";

import PageShell from "../components/layout/PageShell";
import LuxuryButton from "../components/ui/LuxuryButton";
import { getPublicProfile } from "../services/profileService";
import { createCollabRequest } from "../services/collabService";
import { useMusicPlayer } from "../context/MusicPlayerContext";
import { useAuth } from "../context/AuthContext";

function ArtistPage() {
  const { username } = useParams();
  const { user } = useAuth();

  const { playTrack, currentTrack: globalTrack, isPlaying } = useMusicPlayer();

  const [artist, setArtist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedTrack, setSelectedTrack] = useState(null);
  const [collabOpen, setCollabOpen] = useState(false);

  const [collabForm, setCollabForm] = useState({
    projectTitle: "",
    projectType: "Music Collaboration",
    description: "",
    budget: "",
  });

  const currentUserId =
    user?.user?._id || user?.user?.id || user?._id || user?.id;

  useEffect(() => {
    const loadArtist = async () => {
      try {
        const data = await getPublicProfile(username);
        setArtist(data);

        if (data.uploads?.music?.length) {
          setSelectedTrack(data.uploads.music[0]);
        }
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    loadArtist();
  }, [username]);

  const handleSubmitCollabRequest = async (event) => {
    event.preventDefault();

    if (!artist?._id) return;

    if (!collabForm.projectTitle.trim() || !collabForm.description.trim()) {
      alert("Project title and description are required");
      return;
    }

    try {
      await createCollabRequest({
        receiverId: artist._id,
        ...collabForm,
      });

      setCollabOpen(false);

      setCollabForm({
        projectTitle: "",
        projectType: "Music Collaboration",
        description: "",
        budget: "",
      });

      alert("Collaboration request sent");
    } catch {
      alert("Failed to send collaboration request");
    }
  };

  if (loading) {
    return (
      <PageShell>
        <div className="grid min-h-[70vh] place-items-center">
          <h1 className="anthem-title text-6xl text-[#8f171b]">
            LOADING ARTIST WORLD
          </h1>
        </div>
      </PageShell>
    );
  }

  if (!artist) {
    return (
      <PageShell>
        <div className="grid min-h-[70vh] place-items-center text-center">
          <div>
            <h1 className="anthem-title text-7xl text-[#8f171b]">
              ARTIST NOT FOUND
            </h1>
            <p className="mt-4 text-white/40">
              This world does not exist inside Anthem yet.
            </p>
          </div>
        </div>
      </PageShell>
    );
  }

  const primary = artist.theme?.primary || "#971b20";
  const accent = artist.theme?.accent || "#f5f1e8";
  const background = artist.theme?.background || "#050505";
  const card = artist.theme?.card || "#111111";

  const isOwnProfile = String(artist._id) === String(currentUserId);

  const skills = artist.skills?.length
    ? artist.skills
    : ["Creator", "Artist", "Visionary"];

  const musicUploads = artist.uploads?.music || [];
  const videoUploads = artist.uploads?.videos || [];
  const imageUploads = artist.uploads?.images || [];
  const sections =
    artist.world?.sections?.filter((section) => section.enabled) || [];

  const heroTitle = artist.heroTitle || artist.artistName;

  const tagline =
    artist.tagline || artist.world?.introText || "A creator world inside Anthem.";

  const handlePlayTrack = (track) => {
    setSelectedTrack(track);

    playTrack({
      title: track.title,
      url: track.url,
      artistName: artist.artistName,
    });
  };

  return (
    <PageShell>
      <div className="mx-auto max-w-[1550px] pb-24">
        <section
          className="relative min-h-[82vh] overflow-hidden rounded-[2.75rem] border border-white/10"
          style={{ backgroundColor: background }}
        >
          {artist.backgroundVideo ? (
            <video
              src={artist.backgroundVideo}
              autoPlay
              muted
              loop
              playsInline
              className="absolute inset-0 h-full w-full object-cover opacity-70"
            />
          ) : artist.bannerImage ? (
            <img
              src={artist.bannerImage}
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-75"
            />
          ) : (
            <div
              className="absolute inset-0"
              style={{
                background: `radial-gradient(circle at center, ${primary}99, ${background} 72%)`,
              }}
            />
          )}

          <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/50 to-black" />

          <div className="relative z-10 flex min-h-[82vh] flex-col justify-end px-6 pb-10 md:px-10 lg:px-14">
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 text-xs uppercase tracking-[0.65em]"
              style={{ color: primary }}
            >
              {artist.theme?.mood || "Artist World"}
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              className="anthem-title max-w-6xl text-[18vw] uppercase leading-[0.72] tracking-[-0.09em] sm:text-[12vw] lg:text-[8vw]"
              style={{ color: accent }}
            >
              {heroTitle}
            </motion.h1>

            <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr_auto] lg:items-end">
              <div className="h-64 w-64 overflow-hidden rounded-[2rem] border border-white/15 bg-black/60 shadow-2xl">
                {artist.profileImage ? (
                  <img
                    src={artist.profileImage}
                    alt={artist.artistName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="grid h-full place-items-center">
                    <Crown size={56} style={{ color: primary }} />
                  </div>
                )}
              </div>

              <div>
                <h2 className="anthem-title text-6xl tracking-[-0.06em]">
                  {artist.artistName}
                </h2>

                <p className="mt-4 max-w-3xl text-lg leading-relaxed text-white/60">
                  {tagline}
                </p>

                {artist.bio && (
                  <p className="mt-4 max-w-3xl text-white/45">{artist.bio}</p>
                )}

                <div className="mt-6 flex flex-wrap gap-3">
                  {skills.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs uppercase tracking-[0.25em] text-white/55"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <LuxuryButton>Follow</LuxuryButton>

                {!isOwnProfile && (
                  <button
                    type="button"
                    onClick={() => setCollabOpen(true)}
                    className="rounded-full border border-[#8f171b]/40 bg-[#8f171b]/15 px-6 py-4 text-xs uppercase tracking-[0.3em] text-white transition hover:bg-[#8f171b]/25"
                  >
                    Request Collab
                  </button>
                )}

                <LuxuryButton to="/messages" variant="secondary">
                  Message
                </LuxuryButton>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-6 grid gap-5 lg:grid-cols-[1fr_390px]">
          <div className="grid gap-5">
            <WorldIntro artist={artist} primary={primary} card={card} />

            <MusicPlayer
              artist={artist}
              tracks={musicUploads}
              selectedTrack={selectedTrack}
              setSelectedTrack={setSelectedTrack}
              globalTrack={globalTrack}
              isPlaying={isPlaying}
              handlePlayTrack={handlePlayTrack}
              primary={primary}
              card={card}
            />

            <MediaGallery
              title="Visual Gallery"
              icon={ImageIcon}
              items={imageUploads}
              type="image"
              primary={primary}
              card={card}
            />

            <MediaGallery
              title="Video Archive"
              icon={Video}
              items={videoUploads}
              type="video"
              primary={primary}
              card={card}
            />

            {sections.length > 0 && (
              <div className="grid gap-5">
                {sections.map((section, index) => (
                  <motion.article
                    key={`${section.title}-${index}`}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="rounded-[2rem] border border-white/10 p-7"
                    style={{ backgroundColor: card }}
                  >
                    <p
                      className="mb-3 text-xs uppercase tracking-[0.45em]"
                      style={{ color: primary }}
                    >
                      Custom Section
                    </p>

                    <h2 className="anthem-title text-5xl tracking-[-0.06em]">
                      {section.title || `Section ${index + 1}`}
                    </h2>

                    {section.mediaUrl && (
                      <div className="mt-6 overflow-hidden rounded-[1.5rem] border border-white/10">
                        {section.mediaUrl.includes(".mp4") ||
                        section.mediaUrl.includes("video") ? (
                          <video
                            src={section.mediaUrl}
                            controls
                            className="max-h-[520px] w-full object-cover"
                          />
                        ) : (
                          <img
                            src={section.mediaUrl}
                            alt=""
                            className="max-h-[520px] w-full object-cover"
                          />
                        )}
                      </div>
                    )}

                    {section.content && (
                      <p className="mt-6 max-w-4xl whitespace-pre-line text-base leading-relaxed text-white/55">
                        {section.content}
                      </p>
                    )}
                  </motion.article>
                ))}
              </div>
            )}
          </div>

          <aside className="grid h-fit gap-5">
            <StatsCard
              music={musicUploads.length}
              videos={videoUploads.length}
              images={imageUploads.length}
              primary={primary}
              card={card}
            />

            <SocialCard artist={artist} primary={primary} card={card} />

            <div
              className="rounded-[2rem] border border-white/10 p-6"
              style={{ backgroundColor: card }}
            >
              <MessageCircle className="mb-5" style={{ color: primary }} />
              <h2 className="anthem-title text-4xl">OPEN TO COLLAB</h2>
              <p className="mt-3 text-sm leading-relaxed text-white/45">
                Message {artist.artistName} for collaborations, commissions, and
                creator opportunities.
              </p>

              {!isOwnProfile && (
                <button
                  type="button"
                  onClick={() => setCollabOpen(true)}
                  className="mt-5 block w-full rounded-full border border-white/10 bg-white/[0.03] px-5 py-4 text-center text-xs uppercase tracking-[0.3em] text-white/60 transition hover:bg-white/[0.07] hover:text-white"
                >
                  Request Collaboration
                </button>
              )}

              <Link
                to="/messages"
                className="mt-3 block rounded-full border border-white/10 bg-white/[0.03] px-5 py-4 text-center text-xs uppercase tracking-[0.3em] text-white/60 transition hover:bg-white/[0.07] hover:text-white"
              >
                Contact Artist
              </Link>
            </div>
          </aside>
        </section>
      </div>

      {collabOpen && (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-black/75 px-5 backdrop-blur-xl">
          <motion.form
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            onSubmit={handleSubmitCollabRequest}
            className="w-full max-w-2xl rounded-[2rem] border border-white/10 bg-[#050505] p-7 shadow-[0_30px_100px_rgba(0,0,0,.8)]"
          >
            <div className="mb-6 flex items-start justify-between gap-5">
              <div>
                <p
                  className="text-xs uppercase tracking-[0.45em]"
                  style={{ color: primary }}
                >
                  Collaboration Request
                </p>

                <h2 className="anthem-title mt-3 text-5xl">
                  REQUEST {artist.artistName}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setCollabOpen(false)}
                className="grid h-11 w-11 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-white/50 transition hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid gap-4">
              <input
                value={collabForm.projectTitle}
                onChange={(event) =>
                  setCollabForm({
                    ...collabForm,
                    projectTitle: event.target.value,
                  })
                }
                placeholder="Project title"
                className="rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 text-white outline-none placeholder:text-white/25 focus:border-[#8f171b]"
              />

              <select
                value={collabForm.projectType}
                onChange={(event) =>
                  setCollabForm({
                    ...collabForm,
                    projectType: event.target.value,
                  })
                }
                className="rounded-2xl border border-white/10 bg-black px-5 py-4 text-white outline-none focus:border-[#8f171b]"
              >
                <option>Music Collaboration</option>
                <option>Design Request</option>
                <option>Visual Collaboration</option>
                <option>Producer Search</option>
                <option>Vocalist Search</option>
                <option>Editor Search</option>
                <option>Photography</option>
                <option>Videography</option>
                <option>Mixing & Mastering</option>
                <option>Other</option>
              </select>

              <input
                value={collabForm.budget}
                onChange={(event) =>
                  setCollabForm({
                    ...collabForm,
                    budget: event.target.value,
                  })
                }
                placeholder="Budget / unpaid / revenue split"
                className="rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 text-white outline-none placeholder:text-white/25 focus:border-[#8f171b]"
              />

              <textarea
                value={collabForm.description}
                onChange={(event) =>
                  setCollabForm({
                    ...collabForm,
                    description: event.target.value,
                  })
                }
                placeholder="Describe your vision..."
                className="min-h-40 resize-none rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 text-white outline-none placeholder:text-white/25 focus:border-[#8f171b]"
              />

              <button
                type="submit"
                className="mt-2 inline-flex items-center justify-center gap-3 rounded-full border border-[#8f171b]/40 bg-[#8f171b]/15 px-6 py-4 text-sm uppercase tracking-[0.3em] text-white transition hover:bg-[#8f171b]/25"
              >
                <Send size={16} />
                Send Request
              </button>
            </div>
          </motion.form>
        </div>
      )}
    </PageShell>
  );
}

function WorldIntro({ artist, primary, card }) {
  if (!artist.world?.introText && !artist.world?.featuredQuote) return null;

  return (
    <section
      className="rounded-[2rem] border border-white/10 p-7"
      style={{ backgroundColor: card }}
    >
      <p
        className="mb-4 text-xs uppercase tracking-[0.45em]"
        style={{ color: primary }}
      >
        World Manifesto
      </p>

      {artist.world?.featuredQuote && (
        <h2 className="anthem-title max-w-5xl text-6xl leading-[0.9] tracking-[-0.07em] text-white">
          “{artist.world.featuredQuote}”
        </h2>
      )}

      {artist.world?.introText && (
        <p className="mt-6 max-w-4xl text-lg leading-relaxed text-white/55">
          {artist.world.introText}
        </p>
      )}
    </section>
  );
}

function MusicPlayer({
  artist,
  tracks,
  selectedTrack,
  setSelectedTrack,
  globalTrack,
  isPlaying,
  handlePlayTrack,
  primary,
  card,
}) {
  const activeTrackUrl = globalTrack?.url;
  const selectedIsPlaying = selectedTrack?.url === activeTrackUrl && isPlaying;

  return (
    <section
      className="rounded-[2rem] border border-white/10 p-7"
      style={{ backgroundColor: card }}
    >
      <div className="mb-6 flex items-center gap-3">
        <Music style={{ color: primary }} />
        <h2 className="anthem-title text-5xl tracking-[-0.06em]">
          Music World
        </h2>
      </div>

      {selectedTrack ? (
        <div className="rounded-[1.5rem] border border-white/10 bg-black/40 p-5">
          <div className="mb-6 flex items-center gap-4">
            <button
              type="button"
              onClick={() => handlePlayTrack(selectedTrack)}
              className="grid h-16 w-16 place-items-center rounded-full"
              style={{ backgroundColor: primary }}
            >
              {selectedIsPlaying ? <Pause /> : <Play fill="white" />}
            </button>

            <div className="min-w-0">
              <h3 className="anthem-title truncate text-3xl">
                {selectedTrack.title}
              </h3>
              <p className="text-sm text-white/40">{artist.artistName}</p>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {tracks.map((track) => {
              const trackIsPlaying = track.url === activeTrackUrl && isPlaying;

              return (
                <button
                  key={track.url}
                  type="button"
                  onClick={() => {
                    setSelectedTrack(track);
                    handlePlayTrack(track);
                  }}
                  className={`rounded-2xl border p-4 text-left transition ${
                    selectedTrack.url === track.url
                      ? "border-[#971b20] bg-white/[0.06]"
                      : "border-white/10 bg-white/[0.03] hover:bg-white/[0.06]"
                  }`}
                >
                  <p className="truncate text-sm text-white/70">
                    {trackIsPlaying ? "Playing • " : ""}
                    {track.title}
                  </p>
                  <p className="mt-1 text-xs text-white/30">
                    Global Anthem Player
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="rounded-[1.5rem] border border-white/10 bg-black/40 p-6 text-white/40">
          No music uploaded yet.
        </div>
      )}
    </section>
  );
}

function MediaGallery({ title, icon: Icon, items, type, primary, card }) {
  if (!items?.length) return null;

  return (
    <section
      className="rounded-[2rem] border border-white/10 p-7"
      style={{ backgroundColor: card }}
    >
      <div className="mb-6 flex items-center gap-3">
        <Icon style={{ color: primary }} />
        <h2 className="anthem-title text-5xl tracking-[-0.06em]">{title}</h2>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {items.map((item) => (
          <article
            key={item.url}
            className="overflow-hidden rounded-[1.5rem] border border-white/10 bg-black/40"
          >
            <div className="h-64">
              {type === "video" ? (
                <video
                  src={item.url}
                  controls
                  className="h-full w-full object-cover"
                />
              ) : (
                <img
                  src={item.url}
                  alt={item.title}
                  className="h-full w-full object-cover"
                />
              )}
            </div>

            <div className="p-4">
              <p className="truncate text-sm text-white/70">{item.title}</p>
              <p className="mt-1 text-xs uppercase tracking-[0.25em] text-white/30">
                {type}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function StatsCard({ music, videos, images, primary, card }) {
  return (
    <div
      className="rounded-[2rem] border border-white/10 p-6"
      style={{ backgroundColor: card }}
    >
      <p
        className="mb-4 text-xs uppercase tracking-[0.45em]"
        style={{ color: primary }}
      >
        World Stats
      </p>

      <div className="grid grid-cols-3 gap-3 text-center">
        <Stat label="Music" value={music} />
        <Stat label="Videos" value={videos} />
        <Stat label="Images" value={images} />
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
      <p className="anthem-title text-3xl">{value}</p>
      <p className="mt-1 text-[10px] uppercase tracking-[0.25em] text-white/35">
        {label}
      </p>
    </div>
  );
}

function SocialCard({ artist, primary, card }) {
  const socials = [
    {
      label: "Instagram",
      value: artist.socialLinks?.instagram,
    },
    {
      label: "YouTube",
      value: artist.socialLinks?.youtube,
    },
    {
      label: "Website",
      value: artist.socialLinks?.website,
    },
  ].filter((item) => item.value);

  if (!socials.length) return null;

  return (
    <div
      className="rounded-[2rem] border border-white/10 p-6"
      style={{ backgroundColor: card }}
    >
      <h2 className="anthem-title mb-5 text-4xl">SOCIALS</h2>

      <div className="space-y-3">
        {socials.map((item) => (
          <a
            key={item.label}
            href={
              item.value.startsWith("http")
                ? item.value
                : `https://${item.value}`
            }
            target="_blank"
            rel="noreferrer"
            className="flex w-full items-center justify-between rounded-full border border-white/10 bg-white/[0.03] px-5 py-4 text-white/55 transition hover:bg-white/[0.07] hover:text-white"
          >
            <span className="flex items-center gap-3">
              <Globe size={18} style={{ color: primary }} />
              {item.label}
            </span>
            <span>↗</span>
          </a>
        ))}
      </div>
    </div>
  );
}

export default ArtistPage;