// app/admin/publications/page.jsx
"use client";

import { useState, useEffect, useCallback } from "react";
import {
    Plus,
    Pencil,
    Trash2,
    X,
    Loader2,
    FileText,
    Eye,
    EyeOff,
    Image as ImageIcon,
    Link2,
    Hash,
    RefreshCw,
} from "lucide-react";
import { useApiMutation } from "@/app/hooks/useApiMutation";
import api from "@/app/service/api";
import { getCsrfToken } from "@/app/utils/getCsrfToken";
import Layout from "@/app/components/sub_pages/Layout";

const API_BASE =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
const LIST_URL = `${API_BASE}/publications/list`;
const CREATE_URL = `${API_BASE}/publications/create`;
const UPDATE_URL = (id) => `${API_BASE}/publications/update/${id}`;
const DELETE_URL = (id) => `${API_BASE}/publications/delete/${id}`;

const MAX_THUMB_BYTES = 200 * 1024; // 200 KB
const ALLOWED_THUMB_TYPES = ["image/jpeg", "image/png"];

const EMPTY_FORM = {
    title: "",
    subtitle: "",
    description: "",
    driveUrl: "",
    featured: false,
    published: true,
    slug: "",
};

const slugify = (text) =>
    String(text || "")
        .toLowerCase()
        .trim()
        .replace(/[^\w]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 100);

export default function AdminPublicationsPage() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(null);
    const [error, setError] = useState(null);
    const [thumbFile, setThumbFile] = useState(null);
    const [slugTouched, setSlugTouched] = useState(false);

    const listMutation = useApiMutation({ url: LIST_URL, method: "get" });

    const deleteMutation = useApiMutation({
        url: DELETE_URL,
        method: "delete",
        onSuccessExtra: () => load(),
        onErrorExtra: () => setError("Failed to delete"),
    });

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const res = await listMutation.mutateAsync({});
            if (res?.success) setItems(res.data || []);
        } catch (err) {
            console.error(err);
            setError("Failed to load publications");
        } finally {
            setLoading(false);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    const openNew = () => {
        setError(null);
        setThumbFile(null);
        setSlugTouched(false);
        setEditing({ ...EMPTY_FORM });
    };

    const openEdit = (pub) => {
        setError(null);
        setThumbFile(null);
        setSlugTouched(true); // existing slug is "manual"
        setEditing({
            id: pub.id,
            title: pub.title || "",
            subtitle: pub.subtitle || "",
            description: pub.description || "",
            driveUrl: pub.driveFileId || "",
            featured: !!pub.featured,
            published: pub.published !== false,
            slug: pub.slug || slugify(pub.title || ""),
            _thumbnailUrl: pub.thumbnailUrl,
        });
    };

    const closeModal = () => {
        setEditing(null);
        setError(null);
        setThumbFile(null);
        setSlugTouched(false);
    };

    const handleChange = (field, value) => {
        setEditing((prev) => {
            if (!prev) return prev;
            const next = { ...prev, [field]: value };

            // Auto-sync slug from title unless the user manually edited the slug
            if (field === "title" && !slugTouched) {
                next.slug = slugify(value);
            }
            return next;
        });
    };

    const handleSlugChange = (value) => {
        setSlugTouched(true);
        setEditing((prev) => (prev ? { ...prev, slug: value } : prev));
    };

    const regenerateSlug = () => {
        if (!editing) return;
        setSlugTouched(false);
        setEditing((prev) =>
            prev ? { ...prev, slug: slugify(prev.title || "") } : prev,
        );
    };

    const handleThumbChange = (file) => {
        if (!file) {
            setThumbFile(null);
            return;
        }
        if (!ALLOWED_THUMB_TYPES.includes(file.type)) {
            setError("Thumbnail must be a JPG or PNG image.");
            return;
        }
        if (file.size > MAX_THUMB_BYTES) {
            setError(
                `Thumbnail is too large (${(file.size / 1024).toFixed(0)} KB). Max 200 KB.`,
            );
            return;
        }
        setError(null);
        setThumbFile(file);
    };

    const handleDelete = (id) => {
        if (!confirm("Delete this publication?")) return;
        deleteMutation.mutate({ id });
    };

    return (
        <Layout>
            <div className="min-h-screen bg-background">
                <div className="container-wide py-10">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h1 className="text-3xl font-semibold text-primary">
                                Publications
                            </h1>
                            <p className="text-muted-foreground mt-1">
                                Upload the Google Drive link and a thumbnail image.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={openNew}
                            className="btn-primary inline-flex items-center gap-2"
                        >
                            <Plus size={16} />
                            New publication
                        </button>
                    </div>

                    {error && !editing && (
                        <p className="mb-4 text-sm text-destructive bg-destructive/10 rounded-lg px-3 py-2">
                            {error}
                        </p>
                    )}

                    {loading ? (
                        <div className="card flex items-center justify-center py-16">
                            <Loader2 className="animate-spin text-primary" size={28} />
                        </div>
                    ) : items.length === 0 ? (
                        <div className="card text-center py-16">
                            <FileText
                                size={48}
                                className="mx-auto text-muted-foreground/40 mb-3"
                            />
                            <h3 className="text-lg font-semibold text-primary mb-1">
                                No publications
                            </h3>
                            <p className="text-muted-foreground mb-5">
                                Add your first publication.
                            </p>
                            <button
                                type="button"
                                onClick={openNew}
                                className="btn-primary inline-flex items-center gap-2"
                            >
                                <Plus size={16} />
                                New publication
                            </button>
                        </div>
                    ) : (
                        <div className="card p-0 overflow-hidden">
                            <table className="w-full text-sm">
                                <thead className="bg-primary-light/60 text-left">
                                <tr>
                                    <th className="px-4 py-3 font-medium text-primary">
                                        Thumbnail
                                    </th>
                                    <th className="px-4 py-3 font-medium text-primary">
                                        Title
                                    </th>
                                    <th className="px-4 py-3 font-medium text-primary">
                                        Slug
                                    </th>
                                    <th className="px-4 py-3 font-medium text-primary">
                                        Status
                                    </th>
                                    <th className="px-4 py-3 font-medium text-primary text-right">
                                        Actions
                                    </th>
                                </tr>
                                </thead>
                                <tbody>
                                {items.map((pub) => (
                                    <tr key={pub.id} className="border-t border-border">
                                        <td className="px-4 py-3">
                                            {pub.thumbnailUrl ? (
                                                <img
                                                    src={`${API_BASE.replace(/\/api$/, "")}${pub.thumbnailUrl}`}
                                                    alt=""
                                                    className="w-16 h-12 object-cover rounded border border-border"
                                                />
                                            ) : (
                                                <div className="w-16 h-12 flex items-center justify-center bg-muted rounded border border-border text-muted-foreground">
                                                    <ImageIcon size={16} />
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="font-medium text-primary">
                                                {pub.title}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {pub.subtitle}
                                            </p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <code className="text-xs text-muted-foreground">
                                                /{pub.slug || "—"}
                                            </code>
                                        </td>
                                        <td className="px-4 py-3">
                        <span
                            className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${
                                pub.published
                                    ? "bg-accent-light text-accent-foreground"
                                    : "bg-muted text-muted-foreground"
                            }`}
                        >
                          {pub.published ? (
                              <>
                                  <Eye size={12} /> Published
                              </>
                          ) : (
                              <>
                                  <EyeOff size={12} /> Draft
                              </>
                          )}
                        </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => openEdit(pub)}
                                                    className="p-2 rounded-lg text-secondary hover:text-primary hover:bg-primary-light transition-colors"
                                                    aria-label="Edit"
                                                >
                                                    <Pencil size={16} />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(pub.id)}
                                                    disabled={deleteMutation.isPending}
                                                    className="p-2 rounded-lg text-secondary hover:text-destructive hover:bg-destructive/10 transition-colors disabled:opacity-50"
                                                    aria-label="Delete"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {editing && (
                    <PublicationEditorModal
                        key={editing.id ?? "new"}
                        editing={editing}
                        thumbFile={thumbFile}
                        setThumbFile={setThumbFile}
                        handleThumbChange={handleThumbChange}
                        handleSlugChange={handleSlugChange}
                        regenerateSlug={regenerateSlug}
                        slugTouched={slugTouched}
                        error={error}
                        setError={setError}
                        onChange={handleChange}
                        onClose={closeModal}
                        onSaved={() => {
                            load();
                            setEditing(null);
                            setError(null);
                            setThumbFile(null);
                            setSlugTouched(false);
                        }}
                    />
                )}
            </div>
        </Layout>
    );
}

function PublicationEditorModal({
                                    editing,
                                    thumbFile,
                                    setThumbFile,
                                    handleThumbChange,
                                    handleSlugChange,
                                    regenerateSlug,
                                    slugTouched,
                                    error,
                                    setError,
                                    onChange,
                                    onClose,
                                    onSaved,
                                }) {
    const isEdit = !!editing.id;
    const [uploading, setUploading] = useState(false);

    const createMutation = useApiMutation({
        url: CREATE_URL,
        method: "post",
        onSuccessExtra: () => onSaved(),
        onErrorExtra: (err) =>
            setError(err?.response?.data?.message || "Failed to create"),
    });

    const updateMutation = useApiMutation({
        url: UPDATE_URL(editing.id ?? 0),
        method: "put",
        onSuccessExtra: () => onSaved(),
        onErrorExtra: (err) =>
            setError(err?.response?.data?.message || "Failed to update"),
    });

    const saving =
        createMutation.isPending || updateMutation.isPending || uploading;

    const baseFields = () => ({
        title: editing.title.trim(),
        subtitle: editing.subtitle.trim(),
        description: editing.description.trim(),
        driveUrl: editing.driveUrl.trim(),
        featured: String(!!editing.featured),
        published: String(!!editing.published),
        // Always send a slug — fall back to slugify(title) if empty
        slug: (editing.slug || slugify(editing.title)).trim(),
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!editing.title.trim()) return setError("Title is required");
        if (!editing.driveUrl.trim())
            return setError("Google Drive link or file ID is required");

        setError(null);
        const fields = baseFields();

        if (isEdit) {
            if (thumbFile) {
                // Edit WITH a new thumbnail → FormData via api.put + CSRF header
                setUploading(true);
                try {
                    const csrfToken = await getCsrfToken();
                    const fd = new FormData();
                    Object.entries(fields).forEach(([k, v]) => fd.append(k, v));
                    fd.append("thumbnail", thumbFile);

                    await api.put(UPDATE_URL(editing.id), fd, {
                        headers: {
                            "x-csrf-token": csrfToken,
                            // Do NOT set Content-Type — let axios set multipart boundary
                        },
                    });
                    onSaved();
                } catch (err) {
                    setError(
                        err?.response?.data?.message ||
                        err?.message ||
                        "Failed to update",
                    );
                } finally {
                    setUploading(false);
                }
            } else {
                // Edit WITHOUT a new thumbnail → JSON PUT via useApiMutation
                updateMutation.mutate(fields);
            }
        } else {
            // Create → FormData via useApiMutation (POST branch handles FormData)
            const fd = new FormData();
            Object.entries(fields).forEach(([k, v]) => fd.append(k, v));
            if (thumbFile) fd.append("thumbnail", thumbFile);
            createMutation.mutate(fd);
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
        >
            <button
                type="button"
                onClick={onClose}
                className="absolute inset-0 bg-primary/70 backdrop-blur-sm cursor-default"
                aria-label="Close"
                tabIndex={-1}
            />
            <div className="relative z-10 w-full max-w-2xl bg-card rounded-2xl shadow-medium border border-border max-h-[90vh] flex flex-col overflow-hidden">
                <div className="flex items-center justify-between px-6 py-4 border-b border-border">
                    <h2 className="text-lg font-semibold text-primary">
                        {isEdit ? "Edit publication" : "New publication"}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        className="p-2 rounded-lg text-secondary hover:text-primary hover:bg-primary-light transition-colors disabled:opacity-40"
                        aria-label="Close"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="px-6 py-5 overflow-y-auto space-y-4"
                >
                    <AdminField
                        label="Title *"
                        value={editing.title}
                        onChange={(v) => onChange("title", v)}
                    />

                    {/* Slug field — auto-generated from title, editable */}
                    <div>
                        <label className="block text-sm font-medium text-primary mb-1.5">
                            Slug (URL)
                        </label>
                        <div className="flex items-center gap-2">
                            <div className="relative flex-1">
                                <Hash
                                    size={15}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                                />
                                <input
                                    value={editing.slug || ""}
                                    onChange={(e) =>
                                        handleSlugChange(slugify(e.target.value))
                                    }
                                    placeholder="auto-generated-from-title"
                                    className="input-primary w-full text-sm pl-9"
                                />
                            </div>
                            <button
                                type="button"
                                onClick={regenerateSlug}
                                className="btn-outline-primary inline-flex items-center gap-1.5 text-xs px-3 py-2"
                                title="Regenerate from title"
                            >
                                <RefreshCw size={14} />
                                Auto
                            </button>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            Used in the URL:{" "}
                            <code className="text-primary">
                                /insights/publications/{editing.slug || "…"}
                            </code>
                            {!slugTouched && (
                                <span className="ml-1 text-accent">
                                    (auto-synced with title)
                                </span>
                            )}
                        </p>
                    </div>

                    <AdminField
                        label="Subtitle"
                        value={editing.subtitle}
                        onChange={(v) => onChange("subtitle", v)}
                    />
                    <div>
                        <label className="block text-sm font-medium text-primary mb-1.5">
                            Description
                        </label>
                        <textarea
                            value={editing.description}
                            onChange={(e) => onChange("description", e.target.value)}
                            rows={3}
                            className="input-primary w-full text-sm"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-primary mb-1.5">
                            Google Drive link or File ID *
                        </label>
                        <div className="relative">
                            <Link2
                                size={15}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                            />
                            <input
                                value={editing.driveUrl}
                                onChange={(e) => onChange("driveUrl", e.target.value)}
                                placeholder="https://drive.google.com/file/d/…/view or just the file ID"
                                className="input-primary w-full text-sm pl-9"
                            />
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            Paste the share link or just the file ID. The backend extracts
                            the ID and builds the download + share URLs.
                        </p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-primary mb-1.5">
                            Thumbnail image (first page)
                        </label>
                        <div className="flex items-center gap-4">
                            {editing._thumbnailUrl && !thumbFile && (
                                <img
                                    src={`${API_BASE.replace(/\/api$/, "")}${editing._thumbnailUrl}`}
                                    alt="Current thumbnail"
                                    className="w-20 h-16 object-cover rounded border border-border"
                                />
                            )}
                            <label className="btn-outline-primary inline-flex items-center gap-2 text-sm cursor-pointer">
                                <ImageIcon size={16} />
                                Choose image
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png"
                                    onChange={(e) =>
                                        handleThumbChange(e.target.files?.[0] || null)
                                    }
                                    className="hidden"
                                />
                            </label>
                            {thumbFile && (
                                <span className="text-xs text-muted-foreground truncate max-w-[180px]">
                  {thumbFile.name} ({(thumbFile.size / 1024).toFixed(0)} KB)
                </span>
                            )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            JPG or PNG only, max 200 KB. Shown as the card preview.
                        </p>
                    </div>

                    <div className="flex items-center gap-6">
                        <label className="inline-flex items-center gap-2 text-sm text-primary">
                            <input
                                type="checkbox"
                                checked={!!editing.featured}
                                onChange={(e) => onChange("featured", e.target.checked)}
                            />
                            Featured
                        </label>
                        <label className="inline-flex items-center gap-2 text-sm text-primary">
                            <input
                                type="checkbox"
                                checked={!!editing.published}
                                onChange={(e) => onChange("published", e.target.checked)}
                            />
                            Published
                        </label>
                    </div>

                    {error && (
                        <p className="text-sm text-destructive bg-destructive/10 rounded-lg px-3 py-2">
                            {error}
                        </p>
                    )}

                    <div className="flex gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={saving}
                            className="btn-outline-primary flex-1 inline-flex items-center justify-center gap-2 text-sm disabled:opacity-40"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="btn-primary flex-1 inline-flex items-center justify-center gap-2 text-sm disabled:opacity-60"
                        >
                            {saving ? (
                                <>
                                    <Loader2 size={16} className="animate-spin" />
                                    Saving…
                                </>
                            ) : (
                                "Save"
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

function AdminField({ label, value, onChange, placeholder }) {
    return (
        <div>
            <label className="block text-sm font-medium text-primary mb-1.5">
                {label}
            </label>
            <input
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="input-primary w-full text-sm"
            />
        </div>
    );
}