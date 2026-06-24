import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

import {
  Upload,
  Palette,
  Image,
  Music,
  Video,
  Sparkles,
  Plus,
  Trash2,
} from "lucide-react";

import PageShell from "../components/layout/PageShell";
import LuxuryButton from "../components/ui/LuxuryButton";

import { getMyProfile, updateMyProfile } from "../services/profileService";
import { uploadFile } from "../services/uploadService";

import {
  createPost,
  deletePostByMediaUrl,
} from "../services/postService";

const emptyUploads = {
  music: [],
  videos: [],
  images: [],
};

const themePresets = [
  {
    name: "Vampire Royalty",
    primary: "#971b20",
    accent: "#f5f1e8",
    background: "#050505",
    card: "#111111",
  },
  {
    name: "Cyber Underground",
    primary: "#7c3aed",
    accent: "#d8b4fe",
    background: "#030014",
    card: "#12091f",
  },
  {
    name: "Minimal Gallery",
    primary: "#d6d3d1",
    accent: "#ffffff",
    background: "#090909",
    card: "#151515",
  },
  {
    name: "Luxury Brutalist",
    primary: "#c8a45d",
    accent: "#f7ecd0",
    background: "#080604",
    card: "#16110b",
  },
];

function ProfileSetupPage() {
  const [formData, setFormData] = useState({
    artistName: "",
    username: "",
    heroTitle: "",
    tagline: "",
    bio: "",
    introText: "",
    featuredQuote: "",
    skills: "",
    instagram: "",
    youtube: "",
    website: "",
    primary: "#971b20",
    accent: "#f5f1e8",
    background: "#050505",
    card: "#111111",
    mood: "Vampire Royalty",
    font: "cinematic",
    layout: "cinematic",
    profileImage: "",
    bannerImage: "",
    backgroundVideo: "",
    uploads: emptyUploads,
    sections: [],
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState("");

  const buildPayload = (data) => ({
    ...data,
    skills: data.skills
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean),
  });

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const profile = await getMyProfile();

        setFormData({
          artistName: profile.artistName || "",
          username: profile.username || "",
          heroTitle: profile.heroTitle || "",
          tagline: profile.tagline || "",
          bio: profile.bio || "",
          introText: profile.world?.introText || "",
          featuredQuote: profile.world?.featuredQuote || "",
          skills: profile.skills?.join(", ") || "",
          instagram: profile.socialLinks?.instagram || "",
          youtube: profile.socialLinks?.youtube || "",
          website: profile.socialLinks?.website || "",
          primary: profile.theme?.primary || "#971b20",
          accent: profile.theme?.accent || "#f5f1e8",
          background: profile.theme?.background || "#050505",
          card: profile.theme?.card || "#111111",
          mood: profile.theme?.mood || "Vampire Royalty",
          font: profile.theme?.font || "cinematic",
          layout: profile.world?.layout || "cinematic",
          profileImage: profile.profileImage || "",
          bannerImage: profile.bannerImage || "",
          backgroundVideo: profile.backgroundVideo || "",
          uploads: profile.uploads || emptyUploads,
          sections: profile.world?.sections || [],
        });
      } catch {
        alert("Failed to load profile");
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const applyPreset = (preset) => {
    setFormData((prev) => ({
      ...prev,
      mood: preset.name,
      primary: preset.primary,
      accent: preset.accent,
      background: preset.background,
      card: preset.card,
    }));
  };

  const handleFileUpload = async (file, field) => {
    if (!file) return;

    try {
      setUploadingField(field);

      const uploaded = await uploadFile(file);

      if (
        field === "profileImage" ||
        field === "bannerImage" ||
        field === "backgroundVideo"
      ) {
        setFormData((prev) => ({
          ...prev,
          [field]: uploaded.url,
        }));

        return;
      }

      const item = {
        title: file.name,
        url: uploaded.url,
        publicId: uploaded.publicId,
        resourceType: uploaded.resourceType,
      };

      setFormData((prev) => ({
        ...prev,
        uploads: {
          music:
            field === "music"
              ? [...(prev.uploads?.music || []), item]
              : prev.uploads?.music || [],
          videos:
            field === "videos"
              ? [...(prev.uploads?.videos || []), item]
              : prev.uploads?.videos || [],
          images:
            field === "images"
              ? [...(prev.uploads?.images || []), item]
              : prev.uploads?.images || [],
        },
      }));
    } catch (error) {
      alert(error.response?.data?.message || "Upload failed");
    } finally {
      setUploadingField("");
    }
  };

  const removeUpload = async (type, index) => {
    const itemToRemove = formData.uploads[type][index];

    const updatedUploads = {
      ...formData.uploads,
      [type]: formData.uploads[type].filter((_, i) => i !== index),
    };

    const updatedFormData = {
      ...formData,
      uploads: updatedUploads,
    };

    try {
      if (itemToRemove?.url) {
        await deletePostByMediaUrl(itemToRemove.url);
      }

      setFormData(updatedFormData);

      await updateMyProfile(buildPayload(updatedFormData));

      alert("Upload removed from profile and Explore");
    } catch (error) {
      alert(error.response?.data?.message || "Failed to remove upload");
    }
  };

  const publishUpload = async (item, type) => {
    try {
      const mediaType =
        type === "music" ? "audio" : type === "videos" ? "video" : "image";

      await createPost({
        title: item.title,
        caption: `${formData.artistName} published a new ${mediaType} drop.`,
        mediaUrl: item.url,
        mediaType,
      });

      alert("Published to Explore feed");
    } catch (error) {
      alert(error.response?.data?.message || "Failed to publish");
    }
  };

  const addSection = () => {
    setFormData((prev) => ({
      ...prev,
      sections: [
        ...prev.sections,
        {
          type: "custom",
          title: "",
          content: "",
          mediaUrl: "",
          enabled: true,
        },
      ],
    }));
  };

  const updateSection = (index, key, value) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.map((section, i) =>
        i === index ? { ...section, [key]: value } : section
      ),
    }));
  };

  const removeSection = (index) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      await updateMyProfile(buildPayload(formData));

      alert("Artist world saved successfully");
    } catch (error) {
      alert(error.response?.data?.message || "Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <PageShell>
        <div className="grid min-h-[70vh] place-items-center">
          <h1 className="anthem-title text-6xl text-[#8f171b]">
            LOADING WORLD
          </h1>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <div className="mx-auto max-w-[1550px] pb-24">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}>
          <p className="mb-4 text-xs uppercase tracking-[0.7em] text-[#a8171f]">
            Artist World Builder
          </p>

          <h1 className="anthem-title text-[16vw] leading-[0.78] tracking-[-0.08em] sm:text-[11vw] lg:text-[7vw]">
            CUSTOMIZE
            <span className="block text-[#8f171b]">YOUR WORLD</span>
          </h1>
        </motion.div>

        <section className="mt-10 grid gap-6 lg:grid-cols-[1fr_430px]">
          <form
            onSubmit={handleSubmit}
            className="luxury-panel rounded-[2rem] p-6 sm:p-8"
          >
            <SectionTitle icon={Sparkles} title="Identity" />

            <div className="grid gap-5 md:grid-cols-2">
              <Input
                label="Artist Name"
                name="artistName"
                value={formData.artistName}
                onChange={handleChange}
              />

              <Input
                label="Username"
                name="username"
                value={formData.username}
                onChange={handleChange}
              />

              <Input
                label="Hero Title"
                name="heroTitle"
                value={formData.heroTitle}
                onChange={handleChange}
                placeholder="ATRIVM / THE DARK ARCHIVE"
              />

              <Input
                label="Tagline"
                name="tagline"
                value={formData.tagline}
                onChange={handleChange}
                placeholder="Cinematic producer and visual worldbuilder"
              />
            </div>

            <div className="mt-5">
              <Textarea
                label="Bio"
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                placeholder="Describe your sound, art, identity..."
              />
            </div>

            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <Textarea
                label="World Intro"
                name="introText"
                value={formData.introText}
                onChange={handleChange}
                placeholder="Write the opening text for your world..."
              />

              <Textarea
                label="Featured Quote"
                name="featuredQuote"
                value={formData.featuredQuote}
                onChange={handleChange}
                placeholder="A lyric, manifesto, statement, or quote..."
              />
            </div>

            <div className="mt-8">
              <SectionTitle icon={Image} title="Visual World" />
            </div>

            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <UploadBox
                icon={Image}
                title="Profile Image"
                field="profileImage"
                preview={formData.profileImage}
                uploadingField={uploadingField}
                onUpload={handleFileUpload}
                accept="image/*"
              />

              <UploadBox
                icon={Upload}
                title="Banner Image"
                field="bannerImage"
                preview={formData.bannerImage}
                uploadingField={uploadingField}
                onUpload={handleFileUpload}
                accept="image/*"
              />

              <UploadBox
                icon={Video}
                title="Background Video"
                field="backgroundVideo"
                preview={formData.backgroundVideo}
                uploadingField={uploadingField}
                onUpload={handleFileUpload}
                accept="video/*"
                isVideo
              />

              <UploadBox
                icon={Image}
                title="Image Gallery"
                field="images"
                uploadingField={uploadingField}
                onUpload={handleFileUpload}
                accept="image/*"
              />
            </div>

            <div className="mt-8">
              <SectionTitle icon={Music} title="Uploads" />
            </div>

            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <UploadBox
                icon={Music}
                title="Music Uploads"
                field="music"
                uploadingField={uploadingField}
                onUpload={handleFileUpload}
                accept="audio/*"
              />

              <UploadBox
                icon={Video}
                title="Video Uploads"
                field="videos"
                uploadingField={uploadingField}
                onUpload={handleFileUpload}
                accept="video/*"
              />
            </div>

            <UploadList
              title="Music Library"
              items={formData.uploads?.music || []}
              type="music"
              onRemove={removeUpload}
              onPublish={publishUpload}
            />

            <UploadList
              title="Video Library"
              items={formData.uploads?.videos || []}
              type="videos"
              onRemove={removeUpload}
              onPublish={publishUpload}
            />

            <UploadList
              title="Image Gallery"
              items={formData.uploads?.images || []}
              type="images"
              onRemove={removeUpload}
              onPublish={publishUpload}
            />

            <div className="mt-8">
              <SectionTitle icon={Plus} title="Custom Sections" />

              <div className="mt-5 space-y-4">
                {formData.sections.map((section, index) => (
                  <div
                    key={index}
                    className="rounded-[1.5rem] border border-white/10 bg-black/35 p-5"
                  >
                    <div className="mb-4 flex items-center justify-between gap-4">
                      <p className="text-xs uppercase tracking-[0.35em] text-[#a8171f]">
                        Section {index + 1}
                      </p>

                      <button
                        type="button"
                        onClick={() => removeSection(index)}
                        className="text-white/35 transition hover:text-[#d53a43]"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <Input
                        label="Section Title"
                        value={section.title}
                        onChange={(e) =>
                          updateSection(index, "title", e.target.value)
                        }
                      />

                      <Input
                        label="Media URL"
                        value={section.mediaUrl}
                        onChange={(e) =>
                          updateSection(index, "mediaUrl", e.target.value)
                        }
                        placeholder="Optional image/video URL"
                      />
                    </div>

                    <div className="mt-4">
                      <Textarea
                        label="Content"
                        value={section.content}
                        onChange={(e) =>
                          updateSection(index, "content", e.target.value)
                        }
                        placeholder="Write anything: story, services, project notes..."
                      />
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addSection}
                  className="flex w-full items-center justify-center gap-3 rounded-full border border-white/10 bg-white/[0.03] px-5 py-4 text-sm uppercase tracking-[0.3em] text-white/60 transition hover:border-[#971b20] hover:text-white"
                >
                  <Plus size={18} />
                  Add Section
                </button>
              </div>
            </div>

            <div className="mt-8">
              <Input
                label="Skills / Tags"
                name="skills"
                value={formData.skills}
                onChange={handleChange}
                placeholder="Producer, Designer, Vocalist"
              />
            </div>

            <div className="mt-5 grid gap-5 md:grid-cols-3">
              <Input
                label="Instagram"
                name="instagram"
                value={formData.instagram}
                onChange={handleChange}
                placeholder="@atrium"
              />

              <Input
                label="YouTube"
                name="youtube"
                value={formData.youtube}
                onChange={handleChange}
                placeholder="youtube.com/..."
              />

              <Input
                label="Website"
                name="website"
                value={formData.website}
                onChange={handleChange}
                placeholder="atrium.world"
              />
            </div>

            <div className="mt-8 flex flex-wrap gap-4">
              <LuxuryButton>{saving ? "Saving..." : "Save World"}</LuxuryButton>

              <LuxuryButton to={`/artist/${formData.username}`} variant="secondary">
                Preview Page
              </LuxuryButton>
            </div>
          </form>

          <aside className="grid h-fit gap-5">
            <div className="luxury-panel blood-glow rounded-[2rem] p-6">
              <div className="mb-5 flex items-center gap-3">
                <Palette className="text-[#a8171f]" />
                <h2 className="anthem-title text-4xl">THEME CONTROL</h2>
              </div>

              <div className="grid gap-3">
                {themePresets.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/35 p-4 text-left transition hover:border-[#971b20]"
                  >
                    <span className="text-sm text-white/65">{preset.name}</span>

                    <span className="flex gap-2">
                      {[preset.primary, preset.accent, preset.card].map(
                        (color) => (
                          <span
                            key={color}
                            className="h-5 w-5 rounded-full border border-white/20"
                            style={{ backgroundColor: color }}
                          />
                        )
                      )}
                    </span>
                  </button>
                ))}
              </div>

              <div className="mt-5 space-y-5">
                <Input
                  label="Primary Color"
                  name="primary"
                  value={formData.primary}
                  onChange={handleChange}
                />

                <Input
                  label="Accent Color"
                  name="accent"
                  value={formData.accent}
                  onChange={handleChange}
                />

                <Input
                  label="Background"
                  name="background"
                  value={formData.background}
                  onChange={handleChange}
                />

                <Input
                  label="Card Color"
                  name="card"
                  value={formData.card}
                  onChange={handleChange}
                />

                <Select
                  label="World Layout"
                  name="layout"
                  value={formData.layout}
                  onChange={handleChange}
                  options={["cinematic", "minimal", "gallery", "experimental"]}
                />

                <Select
                  label="Page Mood"
                  name="mood"
                  value={formData.mood}
                  onChange={handleChange}
                  options={[
                    "Vampire Royalty",
                    "Minimal Gallery",
                    "Cyber Underground",
                    "Luxury Brutalist",
                  ]}
                />
              </div>
            </div>

            <div className="luxury-panel rounded-[2rem] p-6">
              <p className="mb-4 text-xs uppercase tracking-[0.5em] text-[#a8171f]">
                Live Preview
              </p>

              <div
                className="overflow-hidden rounded-[1.5rem] border border-white/10"
                style={{ backgroundColor: formData.card }}
              >
                <div className="relative h-48 overflow-hidden">
                  {formData.backgroundVideo ? (
                    <video
                      src={formData.backgroundVideo}
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="h-full w-full object-cover"
                    />
                  ) : formData.bannerImage ? (
                    <img
                      src={formData.bannerImage}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div
                      className="h-full"
                      style={{
                        background: `radial-gradient(circle at center, ${formData.primary}, ${formData.background} 75%)`,
                      }}
                    />
                  )}

                  <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black" />
                </div>

                <div className="p-5">
                  <p
                    className="text-xs uppercase tracking-[0.35em]"
                    style={{ color: formData.primary }}
                  >
                    {formData.mood}
                  </p>

                  <h3 className="anthem-title mt-2 text-4xl uppercase">
                    {formData.heroTitle || formData.artistName || "Artist"}
                  </h3>

                  <p className="mt-2 text-sm text-white/40">
                    {formData.tagline || "Your custom creator world preview."}
                  </p>

                  <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                    <MiniStat label="Music" value={formData.uploads?.music?.length || 0} />
                    <MiniStat label="Videos" value={formData.uploads?.videos?.length || 0} />
                    <MiniStat label="Images" value={formData.uploads?.images?.length || 0} />
                  </div>
                </div>
              </div>

              <Link
                to={`/artist/${formData.username}`}
                className="mt-5 block rounded-full border border-[#971b20]/40 bg-[#971b20]/15 px-5 py-4 text-center text-xs uppercase tracking-[0.3em] text-white transition hover:bg-[#971b20]/25"
              >
                Open Public World
              </Link>
            </div>
          </aside>
        </section>
      </div>
    </PageShell>
  );
}

function SectionTitle({ icon: Icon, title }) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <Icon className="text-[#a8171f]" />
      <h2 className="anthem-title text-4xl">{title}</h2>
    </div>
  );
}

function Input({ label, ...props }) {
  return (
    <div>
      <label className="mb-2 block text-xs uppercase tracking-[0.35em] text-white/45">
        {label}
      </label>

      <input
        {...props}
        className="w-full rounded-2xl border border-white/10 bg-black/45 px-5 py-4 text-white outline-none placeholder:text-white/20 focus:border-[#971b20]"
      />
    </div>
  );
}

function Textarea({ label, ...props }) {
  return (
    <div>
      <label className="mb-2 block text-xs uppercase tracking-[0.35em] text-white/45">
        {label}
      </label>

      <textarea
        {...props}
        rows="5"
        className="w-full resize-none rounded-2xl border border-white/10 bg-black/45 px-5 py-4 text-white outline-none placeholder:text-white/20 focus:border-[#971b20]"
      />
    </div>
  );
}

function Select({ label, options, ...props }) {
  return (
    <div>
      <label className="mb-2 block text-xs uppercase tracking-[0.35em] text-white/45">
        {label}
      </label>

      <select
        {...props}
        className="w-full rounded-2xl border border-white/10 bg-black/45 px-5 py-4 text-white outline-none focus:border-[#971b20]"
      >
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </div>
  );
}

function UploadBox({
  icon: Icon,
  title,
  field,
  preview,
  uploadingField,
  onUpload,
  accept,
  isVideo = false,
}) {
  const isUploading = uploadingField === field;

  return (
    <label className="group cursor-pointer rounded-[1.5rem] border border-dashed border-white/15 bg-black/35 p-6 text-left transition hover:border-[#971b20]">
      <input
        type="file"
        className="hidden"
        accept={accept}
        onChange={(e) => onUpload(e.target.files[0], field)}
      />

      {preview ? (
        isVideo ? (
          <video
            src={preview}
            muted
            loop
            playsInline
            className="mb-5 h-40 w-full rounded-[1rem] object-cover"
          />
        ) : (
          <div
            className="mb-5 h-40 rounded-[1rem] bg-cover bg-center"
            style={{ backgroundImage: `url(${preview})` }}
          />
        )
      ) : (
        <Icon className="mb-6 text-[#a8171f]" />
      )}

      <h3 className="anthem-title text-3xl tracking-[-0.05em]">
        {isUploading ? "Uploading..." : title}
      </h3>

      <p className="mt-2 text-sm text-white/35">
        Click to upload through Cloudinary.
      </p>
    </label>
  );
}

function UploadList({ title, items, type, onRemove, onPublish }) {
  if (!items.length) return null;

  return (
    <div className="mt-6 rounded-[1.5rem] border border-white/10 bg-black/35 p-5">
      <h3 className="anthem-title mb-4 text-3xl">{title}</h3>

      <div className="space-y-3">
        {items.map((item, index) => (
          <div
            key={`${item.url}-${index}`}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4"
          >
            <div className="min-w-0">
              <p className="truncate text-sm text-white/70">{item.title}</p>
              <p className="text-xs text-white/30">{item.resourceType}</p>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onPublish(item, type)}
                className="rounded-full border border-[#971b20]/50 bg-[#971b20]/20 px-4 py-2 text-xs uppercase tracking-[0.2em] text-white/70 hover:bg-[#971b20]"
              >
                Publish
              </button>

              <button
                type="button"
                onClick={() => onRemove(type, index)}
                className="rounded-full border border-white/10 px-4 py-2 text-xs uppercase tracking-[0.2em] text-white/40 hover:bg-[#971b20] hover:text-white"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MiniStat({ label, value }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
      <p className="anthem-title text-2xl">{value}</p>
      <p className="mt-1 text-[10px] uppercase tracking-[0.25em] text-white/35">
        {label}
      </p>
    </div>
  );
}

export default ProfileSetupPage;