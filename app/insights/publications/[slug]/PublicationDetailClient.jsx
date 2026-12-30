// app/insights/publications/[slug]/PublicationDetailClient.jsx
"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    ArrowLeft,
    Download,
    FileText,
    Clock,
    Calendar,
    Eye,
    Share2,
    Copy,
    Check,
    X,
    Loader2,
    CheckCircle2,
    Sparkles,
    ChevronRight,
    ArrowRight,
    Tag,
    BookOpen,
    ShieldCheck,
    FileDown,
} from "lucide-react";
import { Layout } from "@/app/components/layout/Layout";
import { useApiMutation } from "@/app/hooks/useApiMutation";

const API_BASE =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
const EXPRESS_CREATE_URL = `${API_BASE}/project-inquiries/create`;

const EMPTY_FORM = {
    name: "",
    company: "",
    designation: "",
    contact: "",
    email: "",
};

const SITE_URL =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (typeof window !== "undefined" ? window.location.origin : "");

export default function PublicationDetailClient({
                                                    publication,
                                                    relatedPublications = [],
                                                }) {
    const router = useRouter();
    const [showDialog, setShowDialog] = useState(false);
    const [form, setForm] = useState(EMPTY_FORM);
    const [errors, setErrors] = useState({});
    const [downloaded, setDownloaded] = useState(false);
    const [submitError, setSubmitError] = useState(null);
    const [copied, setCopied] = useState(false);

    const leadMutation = useApiMutation({
        url: EXPRESS_CREATE_URL,
        method: "post",
        onSuccessExtra: () => {
            triggerDownload(publication.pdfUrl, publication.title);
            setDownloaded(true);
        },
        onErrorExtra: (err) => {
            setSubmitError(
                err?.response?.data?.message ||
                err?.message ||
                "Something went wrong. Please try again.",
            );
        },
    });

    const submitting = leadMutation.isPending;

    const closeDialog = useCallback(() => {
        if (submitting) return;
        setShowDialog(false);
        setForm(EMPTY_FORM);
        setErrors({});
        setDownloaded(false);
        setSubmitError(null);
        setCopied(false);
    }, [submitting]);

    useEffect(() => {
        if (!showDialog) return;
        const onKeyDown = (e) => {
            if (e.key === "Escape") closeDialog();
        };
        document.addEventListener("keydown", onKeyDown);
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", onKeyDown);
            document.body.style.overflow = prevOverflow;
        };
    }, [showDialog, closeDialog]);

    const updateField = (field, value) => {
        setForm((prev) => ({ ...prev, [field]: value }));
        if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
        if (submitError) setSubmitError(null);
    };

    const validate = () => {
        const next = {};
        if (!form.name.trim()) next.name = "Please enter your name";
        if (!form.company.trim()) next.company = "Please enter your company name";
        if (!form.designation.trim())
            next.designation = "Please enter your designation";
        if (!form.contact.trim()) next.contact = "Please enter your contact number";
        else if (!/^[+\d][\d\s\-()]{6,}$/.test(form.contact.trim()))
            next.contact = "Enter a valid contact number";
        if (!form.email.trim()) next.email = "Please enter your email";
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
            next.email = "Enter a valid email address";
        setErrors(next);
        return Object.keys(next).length === 0;
    };

    function triggerDownload(url, title) {
        const a = document.createElement("a");
        a.href = url;
        a.download =
            (title ? title.replace(/[^\w\-]+/g, "_") : "publication") + ".pdf";
        a.style.display = "none";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    }

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!validate()) return;
        setSubmitError(null);

        leadMutation.mutate({
            name: form.name.trim(),
            email: form.email.trim(),
            company: form.company.trim() || null,
            phone: form.contact.trim() || null,
            description: `Publication download: ${publication.title}`,
            projectType: "publication-download",
            budgetRange: "N/A",
            timeline: "N/A",
            selectedFeatures: [],
            customData: {
                designation: form.designation.trim(),
                publicationId: publication.id,
                publicationTitle: publication.title,
                source: "publication-detail-page",
            },
        });
    };

    const shareUrl = `${SITE_URL}/insights/publications/${publication.slug || publication.id}`;

    const handleCopyLink = async () => {
        try {
            await navigator.clipboard.writeText(shareUrl);
        } catch {
            const input = document.createElement("input");
            input.value = shareUrl;
            document.body.appendChild(input);
            input.select();
            document.execCommand("copy");
            document.body.removeChild(input);
        }
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const shareViaWhatsApp = () => {
        window.open(
            `https://wa.me/?text=${encodeURIComponent(`${publication.title} — ${shareUrl}`)}`,
            "_blank",
            "noopener,noreferrer",
        );
    };

    const shareViaLinkedIn = () => {
        window.open(
            `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`,
            "_blank",
            "noopener,noreferrer",
        );
    };

    const shareViaEmail = () => {
        window.location.href = `mailto:?subject=${encodeURIComponent(
            publication.title,
        )}&body=${encodeURIComponent(
            `I thought you might find this useful: ${shareUrl}`,
        )}`;
    };

    return (
        <>
            <Layout>
                <article className="max-w-5xl mx-auto px-4 sm:px-6 py-12 mt-16">
                    {/* Back button */}
                    <div className="mb-4">
                        <Link href="/insights/publications">
                            <button
                                type="button"
                                className="inline-flex items-center gap-2 text-sm text-secondary hover:text-primary transition-colors pl-0"
                            >
                                <ArrowLeft className="w-4 h-4" />
                                Back to Publications
                            </button>
                        </Link>
                    </div>

                    {/* Category / Featured badge */}
                    <div className="mb-3 flex items-center gap-2">
                        {publication.featured && (
                            <span className="badge-accent text-xs">Featured</span>
                        )}
                        {publication.category && (
                            <span className="badge-secondary text-xs">
                                {publication.category}
                            </span>
                        )}
                    </div>

                    {/* Title row with Download button on the right */}
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-3">
                        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-primary leading-tight">
                            {publication.title}
                        </h1>

                    </div>

                    {/* Subtitle */}
                    {publication.subtitle && (
                        <p className="text-lg text-secondary font-medium mb-6">
                            {publication.subtitle}
                        </p>
                    )}

                    {/* Meta bar */}
                    <div className="flex flex-wrap items-center gap-4 py-3 border-y border-border mb-8">
                        {publication.createdAt && (
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Calendar className="w-4 h-4" />
                                <span>
                                    {new Date(publication.createdAt).toLocaleDateString(
                                        "en-US",
                                        {
                                            year: "numeric",
                                            month: "long",
                                            day: "numeric",
                                        },
                                    )}
                                </span>
                            </div>
                        )}
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Clock className="w-4 h-4" />
                            <span>~5 min read</span>
                        </div>
                        <div className="flex-1" />
                        <button
                            type="button"
                            onClick={() => setShowDialog(true)}
                            className="btn-primary inline-flex items-center justify-center gap-2 text-sm whitespace-nowrap shrink-0 px-4 py-2.5"
                        >
                            <Download size={16} />
                            Download PDF
                        </button>
                    </div>

                    {/* Redesigned Thumbnail Preview */}
                    <div className="mb-10">
                        <div className="relative mx-auto w-full max-w-[560px] rounded-2xl bg-gradient-to-br from-slate-50/90 via-white to-slate-100/80 dark:from-card dark:via-card dark:to-secondary/30 p-4 sm:p-5 border border-border/80 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.15)]">

                            <div className="relative rounded-xl overflow-hidden bg-slate-900 aspect-[3/4] w-full shadow-md ring-1 ring-black/5">
                                {publication.thumbnailUrl ? (
                                    <img
                                        src={`${API_BASE.replace(/\/api$/, "")}${publication.thumbnailUrl}`}
                                        alt={`${publication.title} — first page preview`}
                                        className="w-full h-full object-cover object-top"
                                    />
                                ) : (
                                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-primary/90 to-primary text-white/60">
                                        <FileText size={64} strokeWidth={1.2} />
                                        <span className="mt-3 text-xs uppercase tracking-wider text-white/70">
                                            Publication Preview
                                        </span>
                                    </div>
                                )}

                                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/25 to-transparent" />
                            </div>

                        </div>
                    </div>
                    {/* Description / Summary */}
                    {publication.description && (
                        <div className="mb-8 p-6 bg-gradient-to-r from-primary/5 to-transparent rounded-xl border-l-4 border-primary">
                            <p className="text-base sm:text-lg text-foreground leading-relaxed italic whitespace-pre-line">
                                {publication.description}
                            </p>
                        </div>
                    )}

                    {/* Download CTA */}
                    <div className="card-primary rounded-2xl p-6 sm:p-8 mb-12 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-start gap-4">
                            <FileText className="w-8 h-8 text-white shrink-0" />
                            <div>
                                <h3 className="text-xl font-semibold text-white mb-1">
                                    Download this publication
                                </h3>
                                <p className="text-white/80 text-sm">
                                    Get the full PDF for offline reading.
                                </p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => setShowDialog(true)}
                            className="btn-accent text-white inline-flex items-center gap-2 whitespace-nowrap"
                        >
                            <Download size={16} />
                            Download PDF
                        </button>
                    </div>

                    {/* Share section */}
                    <div className="card p-6 mb-12">
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                            <div className="flex items-center gap-2 text-sm font-medium text-primary">
                                <Share2 size={16} />
                                Share this publication
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full sm:w-auto">
                                <button
                                    type="button"
                                    onClick={shareViaWhatsApp}
                                    className="btn-outline-primary inline-flex items-center justify-center gap-2 text-xs py-2.5 px-4"
                                >
                                    WhatsApp
                                </button>
                                <button
                                    type="button"
                                    onClick={shareViaLinkedIn}
                                    className="btn-outline-primary inline-flex items-center justify-center gap-2 text-xs py-2.5 px-4"
                                >
                                    LinkedIn
                                </button>
                                <button
                                    type="button"
                                    onClick={shareViaEmail}
                                    className="btn-outline-primary inline-flex items-center justify-center gap-2 text-xs py-2.5 px-4"
                                >
                                    Email
                                </button>
                                <button
                                    type="button"
                                    onClick={handleCopyLink}
                                    className="btn-outline-primary inline-flex items-center justify-center gap-2 text-xs py-2.5 px-4"
                                >
                                    {copied ? <Check size={14} /> : <Copy size={14} />}
                                    {copied ? "Copied" : "Copy link"}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Related publications */}
                    {relatedPublications.length > 0 && (
                        <div className="mb-12">
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-2">
                                    <Sparkles className="w-5 h-5 text-primary" />
                                    <h2 className="text-2xl font-bold text-primary">
                                        Related Publications
                                    </h2>
                                </div>
                                <Link
                                    href="/insights/publications"
                                    className="inline-flex items-center gap-1 text-sm text-primary hover:text-accent transition-colors"
                                >
                                    View All
                                    <ChevronRight className="w-4 h-4" />
                                </Link>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {relatedPublications.map((related) => (
                                    <Link
                                        key={related.id}
                                        href={`/insights/publications/${related.slug || related.id}`}
                                    >
                                        <div className="card group hover:-translate-y-1 hover:shadow-medium transition-all duration-300 h-full p-0 overflow-hidden">
                                            <div className="relative aspect-[4/3] w-full overflow-hidden bg-primary-light flex items-center justify-center">
                                                {related.thumbnailUrl ? (
                                                    <img
                                                        src={`${API_BASE.replace(/\/api$/, "")}${related.thumbnailUrl}`}
                                                        alt={related.title}
                                                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                                                    />
                                                ) : (
                                                    <FileText
                                                        size={48}
                                                        className="text-primary/40"
                                                        strokeWidth={1.2}
                                                    />
                                                )}
                                            </div>
                                            <div className="p-5">
                                                <h3 className="font-semibold text-base text-primary mb-2 line-clamp-2 group-hover:text-accent transition-colors">
                                                    {related.title}
                                                </h3>
                                                <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                                                    {related.subtitle ||
                                                        related.description}
                                                </p>
                                                <span className="text-primary text-sm font-medium inline-flex items-center gap-1 group-hover:gap-2 transition-all">
                                                    Read more
                                                    <ArrowRight className="w-3 h-3" />
                                                </span>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}
                </article>

                {/* Download Dialog */}
                {showDialog && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="download-dialog-title"
                    >
                        <button
                            type="button"
                            onClick={closeDialog}
                            className="absolute inset-0 bg-primary/70 backdrop-blur-sm cursor-default"
                            aria-label="Close dialog"
                            tabIndex={-1}
                        />
                        <div className="relative z-10 w-full max-w-lg bg-card rounded-2xl shadow-medium border border-border overflow-hidden max-h-[90vh] flex flex-col">
                            <div className="flex items-start justify-between gap-4 px-5 sm:px-6 py-4 border-b border-border">
                                <div className="min-w-0">
                                    <h2
                                        id="download-dialog-title"
                                        className="text-base sm:text-lg font-semibold text-primary leading-tight"
                                    >
                                        {downloaded
                                            ? "Download ready"
                                            : "Download publication"}
                                    </h2>
                                    <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 truncate">
                                        {publication.title}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={closeDialog}
                                    disabled={submitting}
                                    className="p-2 rounded-lg text-secondary hover:text-primary hover:bg-primary-light transition-colors disabled:opacity-40"
                                    aria-label="Close dialog"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="px-5 sm:px-6 py-5 overflow-y-auto">
                                {downloaded ? (
                                    <div className="flex flex-col items-center text-center py-4">
                                        <CheckCircle2
                                            size={48}
                                            className="text-accent mb-4"
                                        />
                                        <h3 className="text-lg font-semibold text-primary mb-2">
                                            Your download has started
                                        </h3>
                                        <p className="text-sm text-muted-foreground mb-5 max-w-sm">
                                            If the file did not begin downloading, use
                                            the button below.
                                        </p>
                                        <div className="flex gap-3">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    triggerDownload(
                                                        publication.pdfUrl,
                                                        publication.title,
                                                    )
                                                }
                                                className="btn-primary inline-flex items-center gap-2 text-sm"
                                            >
                                                <Download size={16} />
                                                Download again
                                            </button>
                                            <button
                                                type="button"
                                                onClick={closeDialog}
                                                className="btn-outline-primary inline-flex items-center gap-2 text-sm"
                                            >
                                                Close
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <form onSubmit={handleSubmit} noValidate>
                                        <p className="text-sm text-muted-foreground mb-5">
                                            Please share a few details to download
                                            this publication.
                                        </p>
                                        <div className="space-y-4">
                                            <Field
                                                label="Name"
                                                id="lead-name"
                                                value={form.name}
                                                onChange={(v) =>
                                                    updateField("name", v)
                                                }
                                                error={errors.name}
                                                placeholder="Your full name"
                                                autoComplete="name"
                                            />
                                            <Field
                                                label="Company Name"
                                                id="lead-company"
                                                value={form.company}
                                                onChange={(v) =>
                                                    updateField("company", v)
                                                }
                                                error={errors.company}
                                                placeholder="Your company"
                                                autoComplete="organization"
                                            />
                                            <Field
                                                label="Designation"
                                                id="lead-designation"
                                                value={form.designation}
                                                onChange={(v) =>
                                                    updateField("designation", v)
                                                }
                                                error={errors.designation}
                                                placeholder="e.g. Strategy Manager"
                                                autoComplete="organization-title"
                                            />
                                            <Field
                                                label="Contact Number"
                                                id="lead-contact"
                                                type="tel"
                                                value={form.contact}
                                                onChange={(v) =>
                                                    updateField("contact", v)
                                                }
                                                error={errors.contact}
                                                placeholder="+91 98xxx xxxxx"
                                                autoComplete="tel"
                                            />
                                            <Field
                                                label="Email ID"
                                                id="lead-email"
                                                type="email"
                                                value={form.email}
                                                onChange={(v) =>
                                                    updateField("email", v)
                                                }
                                                error={errors.email}
                                                placeholder="you@company.com"
                                                autoComplete="email"
                                            />
                                        </div>

                                        {submitError && (
                                            <p className="text-sm text-destructive mt-4 bg-destructive/10 rounded-lg px-3 py-2">
                                                {submitError}
                                            </p>
                                        )}

                                        <div className="flex gap-3 mt-6">
                                            <button
                                                type="button"
                                                onClick={closeDialog}
                                                disabled={submitting}
                                                className="btn-outline-primary flex-1 inline-flex items-center justify-center gap-2 text-sm disabled:opacity-40"
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                type="submit"
                                                disabled={submitting}
                                                className="btn-primary flex-1 inline-flex items-center justify-center gap-2 text-sm disabled:opacity-60"
                                            >
                                                {submitting ? (
                                                    <>
                                                        <Loader2
                                                            size={16}
                                                            className="animate-spin"
                                                        />
                                                        Preparing…
                                                    </>
                                                ) : (
                                                    <>
                                                        <Download size={16} />
                                                        Download
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </form>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </Layout>
        </>
    );
}

function Field({
                   label,
                   id,
                   value,
                   onChange,
                   error,
                   placeholder,
                   type = "text",
                   autoComplete,
               }) {
    return (
        <div>
            <label
                htmlFor={id}
                className="block text-sm font-medium text-primary mb-1.5"
            >
                {label}
            </label>
            <input
                id={id}
                type={type}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                autoComplete={autoComplete}
                className={`input-primary w-full text-sm ${
                    error ? "border-destructive focus:ring-destructive" : ""
                }`}
                aria-invalid={!!error}
                aria-describedby={error ? `${id}-error` : undefined}
            />
            {error && (
                <p id={`${id}-error`} className="text-xs text-destructive mt-1">
                    {error}
                </p>
            )}
        </div>
    );
}