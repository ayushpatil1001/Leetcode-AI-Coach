import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import {
  Camera,
  ExternalLink,
  GraduationCap,
  Link2,
  LogOut,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Sparkles,
  Trash2,
  User as UserIcon,
  X,
} from "lucide-react";

import api, { API_BASE_URL } from "../services/api";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";

const EMPTY_FORM = {
  headline: "",
  bio: "",
  phone: "",
  location: "",
  university: "",
  degree: "",
  graduation_year: "",
  github_username: "",
  leetcode_username: "",
  linkedin_url: "",
  portfolio_url: "",
  skills: "",
  interests: "",
  avatar_url: "",
  banner_url: "",
};

const EDIT_TABS = [
  { id: "basic", label: "Basic Info", icon: UserIcon },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "links", label: "Links", icon: Link2 },
  { id: "skills", label: "Skills & Interests", icon: Sparkles },
  { id: "photos", label: "Photos", icon: Camera },
];

function InputField({ label, name, value, onChange, placeholder, type = "text" }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-1.5">
        {label}
      </label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 transition"
      />
    </div>
  );
}

function TextareaField({ label, name, value, onChange, placeholder, rows = 3 }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-1.5">
        {label}
      </label>
      <textarea
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 transition resize-y"
      />
    </div>
  );
}

function SectionCard({ title, onEdit, children }) {
  return (
    <div className="bg-white rounded-2xl sm:rounded-3xl shadow-sm border border-slate-100 p-5 sm:p-7 hover:shadow-md transition">
      <div className="flex items-center justify-between gap-3 mb-4 sm:mb-5">
        <h2 className="text-lg sm:text-xl font-bold text-slate-900">{title}</h2>
        <button
          type="button"
          onClick={onEdit}
          title={`Edit ${title}`}
          aria-label={`Edit ${title}`}
          className="inline-flex items-center justify-center p-2 rounded-xl text-sky-600 bg-sky-50 hover:bg-sky-100 border border-sky-100 transition cursor-pointer"
        >
          <Pencil className="w-4 h-4" />
        </button>
      </div>
      {children}
    </div>
  );
}

function parseTags(str) {
  return (str || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    navigate("/", { replace: true });
    setTimeout(() => logout(), 0);
  };

  const [profile, setProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [editing, setEditing] = useState(false);
  const [activeTab, setActiveTab] = useState("basic");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);

  useEffect(() => {
    if (!user) return;
    fetchProfile();
  }, [user]);

  useEffect(() => {
    if (!editing) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setEditing(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [editing]);

  const mapToForm = (data) => ({
    headline: data.headline || "",
    bio: data.bio || "",
    phone: data.phone || "",
    location: data.location || "",
    university: data.university || "",
    degree: data.degree || "",
    graduation_year: data.graduation_year || "",
    github_username: data.github_username || "",
    leetcode_username: data.leetcode_username || "",
    linkedin_url: data.linkedin_url || "",
    portfolio_url: data.portfolio_url || "",
    skills: data.skills || "",
    interests: data.interests || "",
    avatar_url: data.avatar_url || "",
    banner_url: data.banner_url || "",
  });

  const fetchProfile = async () => {
    try {
      setLoadingProfile(true);
      const res = await api.get(`/api/profile/${user.id}`);
      setProfile(res.data);
      setFormData(mapToForm(res.data));
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.detail || "Failed to load profile");
    } finally {
      setLoadingProfile(false);
    }
  };

  const openEditor = (tab = "basic") => {
    if (profile) {
      setFormData(mapToForm(profile));
    }
    setActiveTab(tab);
    setEditing(true);
  };

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const saveProfile = async (e) => {
    e?.preventDefault();
    try {
      setSaving(true);
      const res = await api.put(`/api/profile/${user.id}`, formData);
      const updated = res.data?.profile || { ...profile, ...formData };
      setProfile(updated);
      setFormData(mapToForm(updated));
      setEditing(false);
      toast.success("Profile saved successfully!");
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.detail || "Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  const uploadImage = async (file, type) => {
    try {
      setUploading(true);
      const data = new FormData();
      data.append("file", file);

      const endpoint =
        type === "avatar" ? "/api/upload/avatar" : "/api/upload/banner";
      const res = await api.post(endpoint, data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const field = type === "avatar" ? "avatar_url" : "banner_url";
      const putRes = await api.put(`/api/profile/${user.id}`, {
        [field]: res.data.url,
      });
      const updated = putRes.data?.profile || {
        ...profile,
        [field]: res.data.url,
      };
      setProfile(updated);
      setFormData((prev) => ({ ...prev, [field]: res.data.url }));
      toast.success(
        type === "avatar" ? "Avatar updated!" : "Cover banner updated!"
      );
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.detail || "Image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const deleteImage = async (type) => {
    try {
      setUploading(true);
      const field = type === "avatar" ? "avatar_url" : "banner_url";
      await api.put(`/api/profile/${user.id}`, { [field]: "" });
      setProfile((prev) => ({ ...prev, [field]: "" }));
      setFormData((prev) => ({ ...prev, [field]: "" }));
      toast.success(
        type === "avatar" ? "Avatar removed" : "Cover banner removed"
      );
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.detail || "Failed to remove image");
    } finally {
      setUploading(false);
    }
  };

  if (loadingProfile || !profile) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="max-w-6xl mx-auto pt-32 px-6">
          <div className="animate-pulse space-y-6">
            <div className="h-[260px] rounded-3xl bg-white border border-slate-100" />
            <div className="h-44 rounded-3xl bg-white border border-slate-100" />
            <div className="grid md:grid-cols-2 gap-6">
              <div className="h-40 rounded-3xl bg-white border border-slate-100" />
              <div className="h-40 rounded-3xl bg-white border border-slate-100" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const hasLeetCode = Boolean(profile?.leetcode_username?.trim());
  const skillsList = parseTags(profile.skills);
  const interestsList = parseTags(profile.interests);
  const liveSkillsPreview = parseTags(formData.skills);
  const liveInterestsPreview = parseTags(formData.interests);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50/30 to-slate-50 pb-24">
      <Toaster position="top-right" />
      <Navbar />

      {/* Hidden File Inputs */}
      <input
        type="file"
        id="bannerUpload"
        hidden
        accept="image/png,image/jpeg,image/webp,image/gif"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) uploadImage(file, "banner");
          e.target.value = "";
        }}
      />
      <input
        type="file"
        id="avatarUpload"
        hidden
        accept="image/png,image/jpeg,image/webp,image/gif"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) uploadImage(file, "avatar");
          e.target.value = "";
        }}
      />

      <div className="max-w-6xl mx-auto pt-24 sm:pt-28 md:pt-32 px-4 sm:px-6 space-y-5 sm:space-y-6">
        {/* Hero Profile Card */}
        <div className="bg-white rounded-3xl shadow-md border border-slate-100 overflow-hidden">
          {/* Banner */}
          <div className="h-[170px] sm:h-[260px] relative">
            {profile.banner_url ? (
              <img
                src={`${API_BASE_URL}${profile.banner_url}`}
                alt="Banner"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-600" />
            )}

            {/* Quick Banner Actions */}
            <div className="absolute top-4 right-4 flex items-center gap-2">
              <button
                type="button"
                disabled={uploading}
                onClick={() => document.getElementById("bannerUpload").click()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/90 hover:bg-white text-slate-800 text-sm font-semibold shadow-lg backdrop-blur-sm transition cursor-pointer disabled:opacity-60"
              >
                <Camera className="w-4 h-4 text-sky-600" />
                <span className="hidden sm:inline">
                  {uploading ? "Uploading..." : "Change Banner"}
                </span>
              </button>
              {profile.banner_url && (
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => deleteImage("banner")}
                  title="Remove Banner"
                  className="p-2 rounded-xl bg-white/90 hover:bg-red-50 text-red-500 shadow-lg backdrop-blur-sm transition cursor-pointer disabled:opacity-60"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Avatar with Quick Camera Overlay */}
            <div className="absolute left-5 sm:left-10 bottom-[-44px] sm:bottom-[-56px] z-20">
              <div className="relative group">
                <div className="w-24 h-24 sm:w-36 sm:h-36 rounded-full border-[4px] sm:border-[5px] border-white bg-white shadow-xl overflow-hidden">
                  {profile.avatar_url && profile.avatar_url.trim() !== "" ? (
                    <img
                      src={`${API_BASE_URL}${profile.avatar_url}`}
                      alt="Avatar"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-sky-100">
                      <span className="text-4xl sm:text-5xl font-bold text-sky-600">
                        {profile.full_name?.charAt(0) || "U"}
                      </span>
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => document.getElementById("avatarUpload").click()}
                  title="Change profile photo"
                  className="absolute bottom-0.5 right-0.5 sm:bottom-1 sm:right-1 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-sky-500 hover:bg-sky-600 text-white border-[3px] sm:border-4 border-white shadow-lg flex items-center justify-center transition cursor-pointer disabled:opacity-60"
                >
                  <Camera className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Header Details */}
          <div className="px-5 sm:px-10 pt-14 sm:pt-20 pb-6 sm:pb-8">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5">
              <div className="min-w-0">
                <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 break-words">
                  {profile.full_name}
                </h1>
                <p className="mt-1.5 sm:mt-2 text-base sm:text-lg text-slate-600">
                  {profile.headline || "Add a professional headline"}
                </p>

                <div className="mt-3 sm:mt-4 flex flex-wrap items-center gap-x-4 sm:gap-x-5 gap-y-2 text-xs sm:text-sm text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-sky-500" />
                    {profile.location || "Location not added"}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="w-4 h-4 text-sky-500" />
                    {profile.email}
                  </span>
                  {profile.phone && (
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="w-4 h-4 text-sky-500" />
                      {profile.phone}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto shrink-0">
                {hasLeetCode && (
                  <button
                    type="button"
                    onClick={() => navigate("/dashboard")}
                    className="flex-1 sm:flex-initial px-5 py-2.5 sm:py-3 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-sm sm:text-base font-semibold shadow-md transition cursor-pointer"
                  >
                    View Dashboard
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 sm:py-3 rounded-xl border border-red-200 bg-white hover:bg-red-50 text-red-600 text-sm sm:text-base font-semibold transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* About */}
          <SectionCard title="About" onEdit={() => openEditor("basic")}>
            <p className="text-slate-600 leading-relaxed whitespace-pre-line">
              {profile.bio || "No bio added yet. Click Edit to tell others about yourself."}
            </p>
          </SectionCard>

          {/* Contact Information */}
          <SectionCard title="Contact Information" onEdit={() => openEditor("basic")}>
            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Email
                </p>
                <p className="mt-1 text-slate-800 font-medium break-all">
                  {profile.email}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Phone
                </p>
                <p className="mt-1 text-slate-800 font-medium">
                  {profile.phone || "Not added"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Location
                </p>
                <p className="mt-1 text-slate-800 font-medium">
                  {profile.location || "Not added"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Portfolio
                </p>
                {profile.portfolio_url ? (
                  <a
                    href={profile.portfolio_url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-sky-600 hover:underline font-medium break-all"
                  >
                    Visit site <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>
                ) : (
                  <p className="mt-1 text-slate-500">Not added</p>
                )}
              </div>
            </div>
          </SectionCard>

          {/* Education */}
          <SectionCard title="Education" onEdit={() => openEditor("education")}>
            <div className="space-y-3 text-slate-700">
              <div className="flex justify-between gap-4 border-b border-slate-100 pb-2.5">
                <span className="text-slate-400 font-medium">University</span>
                <span className="font-semibold text-right">
                  {profile.university || "Not added"}
                </span>
              </div>
              <div className="flex justify-between gap-4 border-b border-slate-100 pb-2.5">
                <span className="text-slate-400 font-medium">Degree</span>
                <span className="font-semibold text-right">
                  {profile.degree || "Not added"}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-400 font-medium">Graduation</span>
                <span className="font-semibold text-right">
                  {profile.graduation_year || "Not added"}
                </span>
              </div>
            </div>
          </SectionCard>

          {/* Skills & Interests */}
          <SectionCard
            title="Skills & Interests"
            onEdit={() => openEditor("skills")}
          >
            <div className="space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
                  Skills
                </p>
                {skillsList.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {skillsList.map((skill, idx) => (
                      <span
                        key={`${skill}-${idx}`}
                        className="px-3.5 py-1.5 rounded-full text-sm font-medium bg-sky-100 text-sky-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-400">No skills added yet.</p>
                )}
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
                  Interests
                </p>
                {interestsList.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {interestsList.map((interest, idx) => (
                      <span
                        key={`${interest}-${idx}`}
                        className="px-3.5 py-1.5 rounded-full text-sm font-medium bg-indigo-100 text-indigo-700"
                      >
                        {interest}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-400">
                    No interests added yet.
                  </p>
                )}
              </div>
            </div>
          </SectionCard>
        </div>

        {/* Connected Profiles */}
        <SectionCard
          title="Connected Profiles"
          onEdit={() => openEditor("links")}
        >
          <div className="grid md:grid-cols-3 gap-4">
            {/* LeetCode */}
            <div className="border border-slate-200 rounded-2xl p-5 flex flex-col justify-between hover:border-sky-200 hover:shadow-sm transition">
              <div>
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-lg text-slate-900">LeetCode</h3>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      profile.leetcode_username
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {profile.leetcode_username ? "Connected" : "Not linked"}
                  </span>
                </div>
                {profile.leetcode_username ? (
                  <a
                    href={`https://leetcode.com/${profile.leetcode_username}`}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center gap-1 text-sm text-sky-600 hover:underline font-medium"
                  >
                    @{profile.leetcode_username}
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => openEditor("links")}
                    className="mt-3 text-sm text-sky-600 hover:underline font-medium cursor-pointer"
                  >
                    + Connect LeetCode
                  </button>
                )}
              </div>
              {hasLeetCode && (
                <button
                  type="button"
                  onClick={() => navigate("/dashboard")}
                  className="mt-5 w-full py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-sm font-semibold transition cursor-pointer"
                >
                  View Dashboard
                </button>
              )}
            </div>

            {/* GitHub */}
            <div className="border border-slate-200 rounded-2xl p-5 hover:border-sky-200 hover:shadow-sm transition">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-lg text-slate-900">GitHub</h3>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                    profile.github_username
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {profile.github_username ? "Connected" : "Not linked"}
                </span>
              </div>
              {profile.github_username ? (
                <a
                  href={`https://github.com/${profile.github_username}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-1 text-sm text-sky-600 hover:underline font-medium"
                >
                  @{profile.github_username}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => openEditor("links")}
                  className="mt-3 text-sm text-sky-600 hover:underline font-medium cursor-pointer"
                >
                  + Connect GitHub
                </button>
              )}
            </div>

            {/* LinkedIn */}
            <div className="border border-slate-200 rounded-2xl p-5 hover:border-sky-200 hover:shadow-sm transition">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-lg text-slate-900">LinkedIn</h3>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                    profile.linkedin_url
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {profile.linkedin_url ? "Connected" : "Not linked"}
                </span>
              </div>
              {profile.linkedin_url ? (
                <a
                  href={profile.linkedin_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-1 text-sm text-sky-600 hover:underline font-medium"
                >
                  View Profile
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => openEditor("links")}
                  className="mt-3 text-sm text-sky-600 hover:underline font-medium cursor-pointer"
                >
                  + Connect LinkedIn
                </button>
              )}
            </div>
          </div>
        </SectionCard>
      </div>

      {/* Floating Quick Edit Button (Always Accessible on Scroll) */}
      <button
        type="button"
        onClick={() => openEditor("basic")}
        title="Edit Profile"
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 inline-flex items-center gap-2 px-4 py-3 sm:px-5 sm:py-3.5 text-sm sm:text-base rounded-full bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white font-semibold shadow-2xl hover:scale-105 transition cursor-pointer"
      >
        <Pencil className="w-4 h-4" />
        <span className="hidden sm:inline">Edit Profile</span>
        <span className="sm:hidden">Edit</span>
      </button>

      {/* Tabbed Edit Profile Modal */}
      {editing && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 z-50"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditing(false);
          }}
        >
          <form
            onSubmit={saveProfile}
            className="bg-white w-full max-w-2xl max-h-[92vh] sm:max-h-[90vh] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 sm:px-8 py-4 sm:py-5 border-b border-slate-100 shrink-0">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  Edit Profile
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Update your details, links, skills, and photos
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tab Bar */}
            <div className="flex gap-1.5 px-4 sm:px-8 py-2.5 sm:py-3 bg-slate-50/80 border-b border-slate-100 overflow-x-auto shrink-0">
              {EDIT_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition cursor-pointer ${
                      isActive
                        ? "bg-white text-sky-600 shadow-sm border border-sky-100"
                        : "text-slate-500 hover:text-slate-800 hover:bg-white/60"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto px-5 sm:px-8 py-5 sm:py-6 space-y-5">
              {activeTab === "basic" && (
                <>
                  <InputField
                    label="Professional Headline"
                    name="headline"
                    value={formData.headline}
                    onChange={handleChange}
                    placeholder="e.g. Software Engineer | Competitive Programmer"
                  />
                  <TextareaField
                    label="About / Bio"
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    placeholder="Share a short intro about your goals and experience..."
                    rows={4}
                  />
                  <div className="grid sm:grid-cols-2 gap-4">
                    <InputField
                      label="Location"
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      placeholder="e.g. Bengaluru, India"
                    />
                    <InputField
                      label="Phone Number"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="e.g. +91 98765 43210"
                    />
                  </div>
                </>
              )}

              {activeTab === "education" && (
                <>
                  <InputField
                    label="University / College"
                    name="university"
                    value={formData.university}
                    onChange={handleChange}
                    placeholder="e.g. IIT Bombay"
                  />
                  <div className="grid sm:grid-cols-2 gap-4">
                    <InputField
                      label="Degree"
                      name="degree"
                      value={formData.degree}
                      onChange={handleChange}
                      placeholder="e.g. B.Tech in Computer Science"
                    />
                    <InputField
                      label="Graduation Year"
                      name="graduation_year"
                      value={formData.graduation_year}
                      onChange={handleChange}
                      placeholder="e.g. 2027"
                    />
                  </div>
                </>
              )}

              {activeTab === "links" && (
                <>
                  <InputField
                    label="LeetCode Username"
                    name="leetcode_username"
                    value={formData.leetcode_username}
                    onChange={handleChange}
                    placeholder="e.g. neal_wu (username only, not full URL)"
                  />
                  <InputField
                    label="GitHub Username"
                    name="github_username"
                    value={formData.github_username}
                    onChange={handleChange}
                    placeholder="e.g. octocat"
                  />
                  <InputField
                    label="LinkedIn URL"
                    name="linkedin_url"
                    value={formData.linkedin_url}
                    onChange={handleChange}
                    placeholder="https://linkedin.com/in/your-profile"
                  />
                  <InputField
                    label="Portfolio Website"
                    name="portfolio_url"
                    value={formData.portfolio_url}
                    onChange={handleChange}
                    placeholder="https://yourwebsite.com"
                  />
                </>
              )}

              {activeTab === "skills" && (
                <>
                  <div>
                    <TextareaField
                      label="Skills (comma-separated)"
                      name="skills"
                      value={formData.skills}
                      onChange={handleChange}
                      placeholder="Python, C++, React, Dynamic Programming, System Design"
                      rows={3}
                    />
                    {liveSkillsPreview.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        {liveSkillsPreview.map((s, idx) => (
                          <span
                            key={`${s}-${idx}`}
                            className="px-3 py-1 rounded-full text-xs font-medium bg-sky-100 text-sky-700"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <TextareaField
                      label="Interests (comma-separated)"
                      name="interests"
                      value={formData.interests}
                      onChange={handleChange}
                      placeholder="AI/ML, Backend Engineering, Open Source, Contests"
                      rows={3}
                    />
                    {liveInterestsPreview.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        {liveInterestsPreview.map((item, idx) => (
                          <span
                            key={`${item}-${idx}`}
                            className="px-3 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}

              {activeTab === "photos" && (
                <div className="grid sm:grid-cols-2 gap-6">
                  {/* Avatar Card */}
                  <div className="border border-slate-200 rounded-2xl p-5 flex flex-col items-center text-center">
                    <div className="w-24 h-24 rounded-full overflow-hidden bg-sky-100 border-4 border-white shadow-md mb-4">
                      {profile.avatar_url ? (
                        <img
                          src={`${API_BASE_URL}${profile.avatar_url}`}
                          alt="Avatar preview"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-3xl font-bold text-sky-600">
                          {profile.full_name?.charAt(0) || "U"}
                        </div>
                      )}
                    </div>
                    <h3 className="font-bold text-slate-900">Profile Picture</h3>
                    <p className="text-xs text-slate-500 mt-1 mb-4">
                      PNG, JPG, WEBP or GIF (max 5 MB)
                    </p>
                    <div className="w-full space-y-2">
                      <button
                        type="button"
                        disabled={uploading}
                        onClick={() =>
                          document.getElementById("avatarUpload").click()
                        }
                        className="w-full py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-sm font-semibold transition cursor-pointer disabled:opacity-60"
                      >
                        {uploading ? "Uploading..." : "Upload Avatar"}
                      </button>
                      {profile.avatar_url && (
                        <button
                          type="button"
                          disabled={uploading}
                          onClick={() => deleteImage("avatar")}
                          className="w-full py-2.5 rounded-xl border border-red-200 text-red-500 hover:bg-red-50 text-sm font-semibold transition cursor-pointer disabled:opacity-60"
                        >
                          Remove Avatar
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Banner Card */}
                  <div className="border border-slate-200 rounded-2xl p-5 flex flex-col items-center text-center">
                    <div className="w-full h-24 rounded-xl overflow-hidden bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-600 mb-4 shadow-sm">
                      {profile.banner_url && (
                        <img
                          src={`${API_BASE_URL}${profile.banner_url}`}
                          alt="Banner preview"
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <h3 className="font-bold text-slate-900">Cover Banner</h3>
                    <p className="text-xs text-slate-500 mt-1 mb-4">
                      Wide landscape image recommended
                    </p>
                    <div className="w-full space-y-2">
                      <button
                        type="button"
                        disabled={uploading}
                        onClick={() =>
                          document.getElementById("bannerUpload").click()
                        }
                        className="w-full py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-sm font-semibold transition cursor-pointer disabled:opacity-60"
                      >
                        {uploading ? "Uploading..." : "Upload Banner"}
                      </button>
                      {profile.banner_url && (
                        <button
                          type="button"
                          disabled={uploading}
                          onClick={() => deleteImage("banner")}
                          className="w-full py-2.5 rounded-xl border border-red-200 text-red-500 hover:bg-red-50 text-sm font-semibold transition cursor-pointer disabled:opacity-60"
                        >
                          Remove Banner
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Pinned Footer */}
            <div className="flex items-center justify-end gap-2.5 sm:gap-3 px-5 sm:px-8 py-3.5 sm:py-4 border-t border-slate-100 bg-slate-50/60 shrink-0">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="flex-1 sm:flex-initial px-5 sm:px-6 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm sm:text-base font-semibold transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex-1 sm:flex-initial px-5 sm:px-7 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white text-sm sm:text-base font-semibold shadow-md transition cursor-pointer disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
