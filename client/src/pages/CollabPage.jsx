import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { motion } from "framer-motion";

import {
  Users,
  MessageCircle,
  Music,
  Palette,
  Send,
  Check,
  X,
  Crown,
} from "lucide-react";

import PageShell from "../components/layout/PageShell";
import LuxuryButton from "../components/ui/LuxuryButton";

import {
  createCollab,
  getCollabs,
  getMyCollabRequests,
  respondToCollabRequest,
} from "../services/collabService";

import { useAuth } from "../context/AuthContext";

function CollabPage() {
  const { user } = useAuth();

  const currentUserId =
    user?.user?._id || user?.user?.id || user?._id || user?.id;

  const [collabs, setCollabs] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    title: "",
    type: "Music Collaboration",
    description: "",
    skillsNeeded: "",
  });

  const loadCollabs = async () => {
    try {
      const [collabData, requestData] = await Promise.all([
        getCollabs(),
        getMyCollabRequests(),
      ]);

      setCollabs(collabData);
      setRequests(requestData);
    } catch (error) {
      alert(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to load collaborations"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCollabs();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.title.trim() || !form.description.trim()) {
      alert("Title and description required");
      return;
    }

    try {
      const newCollab = await createCollab({
        ...form,
        skillsNeeded: form.skillsNeeded
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      });

      setCollabs((prev) => [newCollab, ...prev]);

      setForm({
        title: "",
        type: "Music Collaboration",
        description: "",
        skillsNeeded: "",
      });
    } catch (error) {
      alert(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to publish collaboration"
      );
    }
  };

  const handleRespond = async (requestId, status) => {
    try {
      const updated = await respondToCollabRequest(requestId, status);

      setRequests((prev) =>
        prev.map((item) => (item._id === requestId ? updated : item))
      );
    } catch (error) {
      console.log("Respond error:", error);

      alert(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to update request"
      );
    }
  };

  return (
    <PageShell>
      <div className="mx-auto max-w-[1500px] pb-20">
        <motion.div
          initial={{
            opacity: 0,
            y: 24,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
        >
          <p className="mb-4 text-xs uppercase tracking-[0.7em] text-[#a8171f]">
            Creator Network
          </p>

          <h1 className="anthem-title text-[16vw] leading-[0.78] tracking-[-0.08em] sm:text-[11vw] lg:text-[7vw]">
            FIND YOUR
            <span className="block text-[#8f171b]">COLLECTIVE</span>
          </h1>

          <p className="mt-7 max-w-3xl text-lg leading-relaxed text-white/55">
            Connect with producers, vocalists, designers, filmmakers, and
            creators across the Anthem society.
          </p>
        </motion.div>

        <section className="mt-12 grid gap-5 lg:grid-cols-[1fr_380px]">
          <div className="space-y-5">
            <RequestInbox
              requests={requests}
              currentUserId={currentUserId}
              handleRespond={handleRespond}
            />

            <form
              onSubmit={handleSubmit}
              className="luxury-panel rounded-[2rem] p-6"
            >
              <p className="text-xs uppercase tracking-[0.4em] text-[#a8171f]">
                Publish Request
              </p>

              <h2 className="anthem-title mt-3 text-5xl">CREATE COLLAB</h2>

              <div className="mt-6 grid gap-4">
                <input
                  value={form.title}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      title: e.target.value,
                    })
                  }
                  placeholder="Project title"
                  className="rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 text-white outline-none placeholder:text-white/25 focus:border-[#8f171b]"
                />

                <select
                  value={form.type}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      type: e.target.value,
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
                </select>

                <input
                  value={form.skillsNeeded}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      skillsNeeded: e.target.value,
                    })
                  }
                  placeholder="Skills needed separated by commas"
                  className="rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 text-white outline-none placeholder:text-white/25 focus:border-[#8f171b]"
                />

                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      description: e.target.value,
                    })
                  }
                  placeholder="Describe your vision..."
                  className="min-h-36 resize-none rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 text-white outline-none placeholder:text-white/25 focus:border-[#8f171b]"
                />

                <button
                  type="submit"
                  className="mt-2 inline-flex items-center gap-3 rounded-full border border-[#8f171b]/40 bg-[#8f171b]/15 px-6 py-4 text-sm uppercase tracking-[0.3em] text-white transition hover:bg-[#8f171b]/25"
                >
                  <Send size={16} />
                  Publish
                </button>
              </div>
            </form>

            {loading ? (
              <div className="luxury-panel rounded-[2rem] p-8">
                <h2 className="anthem-title text-5xl text-[#8f171b]">
                  LOADING NETWORK
                </h2>
              </div>
            ) : collabs.length === 0 ? (
              <div className="luxury-panel rounded-[2rem] p-8">
                <h2 className="anthem-title text-5xl">NO REQUESTS YET</h2>
              </div>
            ) : (
              <div className="grid gap-5">
                {collabs.map((item, index) => (
                  <motion.article
                    key={item._id}
                    initial={{
                      opacity: 0,
                      y: 24,
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                    }}
                    transition={{
                      delay: index * 0.08,
                    }}
                    className="luxury-panel rounded-[2rem] p-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-5">
                      <div>
                        <p className="text-xs uppercase tracking-[0.35em] text-[#a8171f]">
                          {item.type}
                        </p>

                        <h2 className="anthem-title mt-3 text-5xl tracking-[-0.06em]">
                          {item.title}
                        </h2>

                        <p className="mt-2 text-sm text-white/40">
                          Posted by {item.creator?.artistName}
                        </p>

                        <p className="mt-5 max-w-3xl text-base leading-relaxed text-white/50">
                          {item.description}
                        </p>

                        {item.skillsNeeded?.length > 0 && (
                          <div className="mt-5 flex flex-wrap gap-3">
                            {item.skillsNeeded.map((skill) => (
                              <div
                                key={skill}
                                className="rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-xs uppercase tracking-[0.2em] text-white/55"
                              >
                                {skill}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <Link to={`/artist/${item.creator?.username}`}>
                        <LuxuryButton variant="secondary">
                          View Artist
                        </LuxuryButton>
                      </Link>
                    </div>
                  </motion.article>
                ))}
              </div>
            )}
          </div>

          <aside className="grid h-fit gap-5">
            <div className="luxury-panel blood-glow rounded-[2rem] p-6">
              <Users className="mb-5 text-[#a8171f]" />

              <h2 className="anthem-title text-4xl">OPEN NETWORK</h2>

              <p className="mt-4 text-sm leading-relaxed text-white/45">
                Public collab posts and direct private requests now work
                together as Anthem’s creator network.
              </p>
            </div>

            <div className="luxury-panel rounded-[2rem] p-6">
              <div className="mb-5 flex items-center gap-3">
                <Music className="text-[#a8171f]" />

                <h2 className="anthem-title text-4xl">TRENDING SKILLS</h2>
              </div>

              <div className="space-y-3">
                {[
                  "Darkwave Production",
                  "Mixing",
                  "Mastering",
                  "Album Artwork",
                  "Cinematic Editing",
                  "Visual Branding",
                ].map((skill) => (
                  <div
                    key={skill}
                    className="rounded-full border border-white/10 bg-white/[0.03] px-5 py-3 text-sm text-white/55"
                  >
                    {skill}
                  </div>
                ))}
              </div>
            </div>

            <div className="luxury-panel rounded-[2rem] p-6">
              <Palette className="mb-5 text-[#a8171f]" />

              <h2 className="anthem-title text-4xl">CREATOR STATUS</h2>

              <div className="mt-5 flex items-center gap-3 rounded-2xl border border-white/10 bg-black/35 p-4">
                <div className="h-3 w-3 rounded-full bg-[#971b20]" />

                <span className="text-sm text-white/55">
                  Live creator network active
                </span>
              </div>

              <Link
                to="/messages"
                className="mt-5 flex w-full items-center justify-center gap-3 rounded-full border border-white/10 bg-white/[0.03] px-5 py-4 text-sm uppercase tracking-[0.25em] text-white/60 transition hover:bg-white/[0.07] hover:text-white"
              >
                <MessageCircle size={18} />
                Open Messages
              </Link>
            </div>
          </aside>
        </section>
      </div>
    </PageShell>
  );
}

function RequestInbox({ requests, currentUserId, handleRespond }) {
  if (!requests?.length) return null;

  return (
    <section className="luxury-panel rounded-[2rem] p-6">
      <p className="text-xs uppercase tracking-[0.4em] text-[#a8171f]">
        Private Requests
      </p>

      <h2 className="anthem-title mt-3 text-5xl">COLLAB INBOX</h2>

      <div className="mt-6 grid gap-4">
        {requests.map((request) => {
          const isReceiver =
            String(request.receiver?._id) === String(currentUserId);

          const otherUser = isReceiver ? request.sender : request.receiver;

          return (
            <article
              key={request._id}
              className="rounded-[1.5rem] border border-white/10 bg-white/[0.025] p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-5">
                <div>
                  <div className="mb-4 flex items-center gap-4">
                    <div className="h-14 w-14 overflow-hidden rounded-full border border-white/10 bg-black">
                      {otherUser?.profileImage ? (
                        <img
                          src={otherUser.profileImage}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="grid h-full place-items-center">
                          <Crown size={20} className="text-[#8f171b]" />
                        </div>
                      )}
                    </div>

                    <div>
                      <p className="text-xs uppercase tracking-[0.3em] text-[#a8171f]">
                        {isReceiver ? "Incoming Request" : "Sent Request"}
                      </p>

                      <h3 className="anthem-title text-3xl">
                        {otherUser?.artistName}
                      </h3>
                    </div>
                  </div>

                  <h4 className="anthem-title text-4xl tracking-[-0.06em]">
                    {request.projectTitle}
                  </h4>

                  <p className="mt-1 text-xs uppercase tracking-[0.3em] text-white/30">
                    {request.projectType} • {request.status}
                  </p>

                  {request.budget && (
                    <p className="mt-3 text-sm text-white/45">
                      Budget: {request.budget}
                    </p>
                  )}

                  <p className="mt-4 max-w-3xl text-sm leading-relaxed text-white/55">
                    {request.description}
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  {isReceiver && request.status === "Pending" && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleRespond(request._id, "Accepted")}
                        className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-5 py-3 text-xs uppercase tracking-[0.25em] text-white/65 transition hover:bg-[#8f171b]/20 hover:text-white"
                      >
                        <Check size={15} />
                        Accept
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRespond(request._id, "Declined")}
                        className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-5 py-3 text-xs uppercase tracking-[0.25em] text-white/45 transition hover:bg-white/[0.07] hover:text-white"
                      >
                        <X size={15} />
                        Decline
                      </button>
                    </>
                  )}

                  {request.status === "Accepted" && (
                    <Link
                      to="/messages"
                      className="inline-flex items-center gap-2 rounded-full border border-[#8f171b]/40 bg-[#8f171b]/15 px-5 py-3 text-xs uppercase tracking-[0.25em] text-white transition hover:bg-[#8f171b]/25"
                    >
                      <MessageCircle size={15} />
                      Open Chat
                    </Link>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default CollabPage;