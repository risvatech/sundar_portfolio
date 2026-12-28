"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
    Download,
    FileText,
    ArrowRight,
    X,
    Loader2,
    CheckCircle2,
    Share2,
    Copy,
    Check,
} from "lucide-react";
import { Layout } from "@/app/components/layout/Layout";
import { useApiMutation } from "@/app/hooks/useApiMutation";

const API_BASE =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
const PUBLICATIONS_LIST_URL = `${API_BASE}/publications/list?published=true`;
const EXPRESS_CREATE_URL = `${API_BASE}/project-inquiries/create`;

const EMPTY_FORM = {
    name: "",
    company: "",
    designation: "",
    contact: "",
    email: "",
};

// Base URL of your site for building share links
const SITE_URL =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (typeof window !== "undefined" ? window.location.origin : "");

export default function PublicationsPage() {
    const searchParams = useSearchParams();
    const router = useRouter();

    const [publications, setPublications] = useState([]);
    const [loadingList, setLoadingList] = useState(true);
    const [downloadTarget, setDownloadTarget] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);
    const [errors, setErrors] = useState({});
    const [downloaded, setDownloaded] = useState(false);
    const [submitError, setSubmitError] = useState(null);
    const [copied, setCopied] = useState(false);
    const [deepLinkHandled, setDeepLinkHandled] = useState(false);

    const listMutation = useApiMutation({
        url: PUBLICATIONS_LIST_URL,
        method: "get",
    });

    // Load publications
    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const res = await listMutation.mutateAsync({});
                if (!cancelled && res?.success) {
                    setPublications(res.data || []);
                }
            } catch (err) {
                console.error("Failed to load publications:", err);
            } finally {
                if (!cancelled) setLoadingList(false);
            }
        })();
        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // 🔑 Deep link: if ?pub=<id> is present, auto-open the download dialog
    useEffect(() => {
        if (loadingList || deepLinkHandled) return;
        const pubId = searchParams.get("pub");
        if (!pubId || publications.length === 0) return;

        const match = publications.find(
            (p) => String(p.id) === String(pubId) || p.slug === pubId,
        );
        if (match) {
            setDownloadTarget(match);
            setDeepLinkHandled(true);
        } else {
            // Publication not found — clean up URL
            setDeepLinkHandled(true);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [loadingList, publications, searchParams, deepLinkHandled]);

    const leadMutation = useApiMutation({
        url: EXPRESS_CREATE_URL,
        method: "post",
        onSuccessExtra: () => {
            if (!downloadTarget) return;
            triggerDownload(downloadTarget.pdfUrl, downloadTarget.title);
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
        setDownloadTarget(null);
        setForm(EMPTY_FORM);
        setErrors({});
        setDownloaded(false);
        setSubmitError(null);
        setCopied(false);

        // If the dialog was opened via ?pub=, remove the query param so
        // refreshing/reopening doesn't re-open the form unexpectedly
        if (searchParams.get("pub")) {
            const url = new URL(window.location.href);
            url.searchParams.delete("pub");
            router.replace(url.pathname + url.search, { scroll: false });
        }
    }, [submitting, searchParams, router]);

    useEffect(() => {
        if (!downloadTarget) return;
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
    }, [downloadTarget, closeDialog]);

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
        if (!downloadTarget) return;
        if (!validate()) return;
        setSubmitError(null);

        leadMutation.mutate({
            name: form.name.trim(),
            email: form.email.trim(),
            company: form.company.trim() || null,
            phone: form.contact.trim() || null,
            description: `Publication download: ${downloadTarget.title}`,
            projectType: "publication-download",
            budgetRange: "N/A",
            timeline: "N/A",
            selectedFeatures: [],
            customData: {
                designation: form.designation.trim(),
                publicationId: downloadTarget.id,
                publicationTitle: downloadTarget.title,
                source: "publications-page",
            },
        });
    };

    // ---------- Share helpers ----------
    // Share **our own page URL with ?pub=<id>**, not the raw Drive link
    const buildShareUrl = (pub) => {
        const base =
            SITE_URL ||
            (typeof window !== "undefined" ? window.location.origin : "");
        return `${base}/insights/publications?pub=${pub.id}`;
    };

    const shareUrl = downloadTarget ? buildShareUrl(downloadTarget) : "";
    const shareTitle = downloadTarget?.title || "Publication";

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
            `https://wa.me/?text=${encodeURIComponent(`${shareTitle} — ${shareUrl}`)}`,
            "_blank",
            "noopener,noreferrer",
        );
    };

    const shareViaLinkedIn = () => {
        window.open(
            `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
                shareUrl,
            )}`,
            "_blank",
            "noopener,noreferrer",
        );
    };

    const shareViaEmail = () => {
        window.location.href = `mailto:?subject=${encodeURIComponent(
            shareTitle,
        )}&body=${encodeURIComponent(
            `I thought you might find this useful: ${shareUrl}`,
        )}`;
    };

    const shareViaNative = async () => {
        if (navigator.share) {
            try {
                await navigator.share({ title: shareTitle, url: shareUrl });
            } catch {
                /* cancelled */
            }
        } else {
            handleCopyLink();
        }
    };

    return (
        <>
            <Layout>
                {/* Hero */}
                <section className="pt-32 pb-10">
                    <div className="container-wide text-center">
            <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
              Resources & Downloads
            </span>
                        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold text-foreground mb-6">
                            Our <span className="text-gradient-primary">Publications</span>
                        </h1>
                        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                            White papers, strategic briefs, and capability publications.
                            Download for offline reading.
                        </p>
                    </div>
                </section>

                {/* Publications Grid */}
                <section className="section-padding">
                    <div className="container-wide">
                        {loadingList ? (
                            <div className="flex items-center justify-center py-16">
                                <Loader2 className="animate-spin text-primary" size={28} />
                            </div>
                        ) : (
                            <>
                                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                                    {publications.map((pub) => (
                                        <article
                                            key={pub.id}
                                            className="card group flex flex-col overflow-hidden p-0 hover:-translate-y-1 hover:shadow-medium transition-all duration-300"
                                        >
                                            <div className="relative aspect-[4/3] w-full overflow-hidden bg-primary-light flex items-center justify-center">
                                                {pub.thumbnailUrl ? (
                                                    <img
                                                        src={`${API_BASE.replace(/\/api$/, "")}${pub.thumbnailUrl}`}
                                                        alt={`${pub.title} — first page preview`}
                                                        loading="lazy"
                                                        decoding="async"
                                                        className="w-full h-full object-cover object-top"
                                                    />
                                                ) : (
                                                    <div className="flex flex-col items-center justify-center text-primary/40">
                                                        <FileText size={64} strokeWidth={1.2} />
                                                        <span className="mt-3 text-xs font-medium tracking-wide uppercase">
                              {pub.category}
                            </span>
                                                    </div>
                                                )}
                                                {pub.featured && (
                                                    <span className="absolute top-4 left-4 badge-accent text-xs z-10">
                            Featured
                          </span>
                                                )}
                                            </div>

                                            <div className="flex flex-col flex-1 p-6">
                                                <h2 className="text-xl font-semibold text-primary leading-tight mb-3">
                                                    {pub.title}
                                                </h2>
                                                <p className="text-sm text-secondary font-medium mb-3">
                                                    {pub.subtitle}
                                                </p>
                                                <p className="text-sm text-muted-foreground leading-relaxed mb-5 line-clamp-3 flex-1">
                                                    {pub.description}
                                                </p>

                                                <button
                                                    type="button"
                                                    onClick={() => setDownloadTarget(pub)}
                                                    className="btn-primary w-full inline-flex items-center justify-center gap-2 text-sm px-4 py-2.5"
                                                >
                                                    <Download size={16} />
                                                    Download
                                                </button>
                                            </div>
                                        </article>
                                    ))}
                                </div>

                                {publications.length === 0 && (
                                    <div className="text-center py-16">
                                        <FileText
                                            size={48}
                                            className="mx-auto text-muted-foreground/40 mb-4"
                                        />
                                        <h3 className="text-xl font-semibold text-primary mb-2">
                                            No publications yet
                                        </h3>
                                        <p className="text-muted-foreground">
                                            New white papers and publications will appear here soon.
                                        </p>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </section>

                {/* CTA strip */}
                <section className="pb-20">
                    <div className="container-wide">
                        <div className="card-primary rounded-2xl p-8 sm:p-12 flex flex-col sm:flex-row items-center justify-between gap-6">
                            <div>
                                <h3 className="text-2xl font-semibold text-white mb-2">
                                    Want a tailored briefing?
                                </h3>
                                <p className="text-white/80 max-w-lg">
                                    We can walk your team through the findings and map them to
                                    your product lines and clusters.
                                </p>
                            </div>
                            <Link
                                href="/contact"
                                className="btn-accent text-white inline-flex items-center gap-2 whitespace-nowrap"
                            >
                                Talk to us
                                <ArrowRight size={16} />
                            </Link>
                        </div>
                    </div>
                </section>

                {/* Dialog */}
                {downloadTarget && (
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
                                        {downloaded ? "Download ready" : "Download publication"}
                                    </h2>
                                    <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 truncate">
                                        {downloadTarget.title}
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
                                        <CheckCircle2 size={48} className="text-accent mb-4" />
                                        <h3 className="text-lg font-semibold text-primary mb-2">
                                            Your download has started
                                        </h3>
                                        <p className="text-sm text-muted-foreground mb-5 max-w-sm">
                                            If the file did not begin downloading, use the button
                                            below.
                                        </p>

                                        <div className="flex gap-3 mb-6">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    triggerDownload(
                                                        downloadTarget.pdfUrl,
                                                        downloadTarget.title,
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

                                        {/* Share — shares YOUR page URL, not the raw Drive URL */}
                                        <div className="w-full border-t border-border pt-5">
                                            <div className="flex items-center justify-center gap-2 text-sm font-medium text-primary mb-3">
                                                <Share2 size={16} />
                                                Share this publication
                                            </div>
                                            <p className="text-xs text-muted-foreground mb-4">
                                                Anyone who opens the link will be asked for their
                                                details before downloading.
                                            </p>

                                            <div className="flex items-center gap-2 bg-primary-light rounded-lg px-3 py-2 mb-4">
                                                <input
                                                    readOnly
                                                    value={shareUrl}
                                                    onFocus={(e) => e.target.select()}
                                                    className="flex-1 bg-transparent text-xs text-primary outline-none min-w-0"
                                                    aria-label="Share link"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={handleCopyLink}
                                                    className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:text-accent transition-colors shrink-0"
                                                >
                                                    {copied ? (
                                                        <>
                                                            <Check size={14} className="text-accent" />
                                                            Copied
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Copy size={14} />
                                                            Copy
                                                        </>
                                                    )}
                                                </button>
                                            </div>

                                            <div className="grid grid-cols-2 gap-2">
                                                <button
                                                    type="button"
                                                    onClick={shareViaWhatsApp}
                                                    className="btn-outline-primary inline-flex items-center justify-center gap-2 text-xs py-2.5"
                                                >
                                                    WhatsApp
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={shareViaLinkedIn}
                                                    className="btn-outline-primary inline-flex items-center justify-center gap-2 text-xs py-2.5"
                                                >
                                                    LinkedIn
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={shareViaEmail}
                                                    className="btn-outline-primary inline-flex items-center justify-center gap-2 text-xs py-2.5"
                                                >
                                                    Email
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={shareViaNative}
                                                    className="btn-outline-primary inline-flex items-center justify-center gap-2 text-xs py-2.5"
                                                >
                                                    <Share2 size={14} />
                                                    More
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <form onSubmit={handleSubmit} noValidate>
                                        <p className="text-sm text-muted-foreground mb-5">
                                            Please share a few details to download this publication.
                                        </p>

                                        <div className="space-y-4">
                                            <Field
                                                label="Name"
                                                id="lead-name"
                                                value={form.name}
                                                onChange={(v) => updateField("name", v)}
                                                error={errors.name}
                                                placeholder="Your full name"
                                                autoComplete="name"
                                            />
                                            <Field
                                                label="Company Name"
                                                id="lead-company"
                                                value={form.company}
                                                onChange={(v) => updateField("company", v)}
                                                error={errors.company}
                                                placeholder="Your company"
                                                autoComplete="organization"
                                            />
                                            <Field
                                                label="Designation"
                                                id="lead-designation"
                                                value={form.designation}
                                                onChange={(v) => updateField("designation", v)}
                                                error={errors.designation}
                                                placeholder="e.g. Strategy Manager"
                                                autoComplete="organization-title"
                                            />
                                            <Field
                                                label="Contact Number"
                                                id="lead-contact"
                                                type="tel"
                                                value={form.contact}
                                                onChange={(v) => updateField("contact", v)}
                                                error={errors.contact}
                                                placeholder="+91 98xxx xxxxx"
                                                autoComplete="tel"
                                            />
                                            <Field
                                                label="Email ID"
                                                id="lead-email"
                                                type="email"
                                                value={form.email}
                                                onChange={(v) => updateField("email", v)}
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
                                                        <Loader2 size={16} className="animate-spin" />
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