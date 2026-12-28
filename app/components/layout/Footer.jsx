// app/components/layout/Footer.jsx
"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Mail,
  Linkedin,
  ArrowRight,
  Facebook,
  Twitter,
  MessageCircle,
  Download,
  X,
  Loader2,
  CheckCircle2,
  Share2,
  Copy,
  Check,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import Logo from "@/public/sundar-logo-big.png";
import { useApiMutation } from "@/app/hooks/useApiMutation";

// Google Drive file ID for the corporate brochure
const BROCHURE_DRIVE_ID = "1dv_UJ9uXcWTIO-igYlJkDwMSRuLKhcXt";

// Direct download URL — Google serves the PDF, your server does not
const BROCHURE_DOWNLOAD_URL = `https://drive.google.com/uc?export=download&confirm=t&id=${BROCHURE_DRIVE_ID}`;

// Site URL — used to build the share page link
const SITE_URL =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (typeof window !== "undefined" ? window.location.origin : "");

// Share link points to the home page with ?brochure=1.
// The Footer reads this param on mount and opens its own dialog.
const BROCHURE_SHARE_URL = `${SITE_URL}/?brochure=1`;

const EXPRESS_CREATE_URL =
    (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api") +
    "/project-inquiries/create";

const EMPTY_FORM = {
  name: "",
  company: "",
  designation: "",
  contact: "",
  email: "",
};

const Footer = () => {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [downloaded, setDownloaded] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [copied, setCopied] = useState(false);
  const [deepLinkHandled, setDeepLinkHandled] = useState(false);

  // Deep-link: if ?brochure=1 is in the URL, auto-open the dialog
  useEffect(() => {
    if (deepLinkHandled) return;
    if (searchParams.get("brochure") === "1") {
      setOpen(true);
      setDeepLinkHandled(true);
    }
  }, [searchParams, deepLinkHandled]);

  const leadMutation = useApiMutation({
    url: EXPRESS_CREATE_URL,
    method: "post",
    onSuccessExtra: () => {
      triggerDownload(BROCHURE_DOWNLOAD_URL);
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
    setOpen(false);
    setForm(EMPTY_FORM);
    setErrors({});
    setDownloaded(false);
    setSubmitError(null);
    setCopied(false);

    // If opened via ?brochure=1, strip the query param so refresh doesn't re-open
    if (searchParams.get("brochure")) {
      const url = new URL(window.location.href);
      url.searchParams.delete("brochure");
      router.replace(url.pathname + url.search, { scroll: false });
    }
  }, [submitting, searchParams, router]);

  useEffect(() => {
    if (!open) return;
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
  }, [open, closeDialog]);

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

  function triggerDownload(url) {
    const a = document.createElement("a");
    a.href = url;
    a.download = "Sundara-Moorthy-A4-Brochure.pdf";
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
      description: "Corporate Brochure download",
      projectType: "brochure-download",
      budgetRange: "N/A",
      timeline: "N/A",
      selectedFeatures: [],
      customData: {
        designation: form.designation.trim(),
        publicationId: "corporate-brochure-2026-27",
        publicationTitle: "Corporate Brochure 2026–27",
        source: "footer",
      },
    });
  };

  const shareTitle = "Corporate Brochure 2026–27";

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(BROCHURE_SHARE_URL);
    } catch {
      const input = document.createElement("input");
      input.value = BROCHURE_SHARE_URL;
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
        `https://wa.me/?text=${encodeURIComponent(
            `${shareTitle} — ${BROCHURE_SHARE_URL}`,
        )}`,
        "_blank",
        "noopener,noreferrer",
    );
  };

  const shareViaLinkedIn = () => {
    window.open(
        `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
            BROCHURE_SHARE_URL,
        )}`,
        "_blank",
        "noopener,noreferrer",
    );
  };

  const shareViaEmail = () => {
    window.location.href = `mailto:?subject=${encodeURIComponent(
        shareTitle,
    )}&body=${encodeURIComponent(
        `I thought you might find this useful: ${BROCHURE_SHARE_URL}`,
    )}`;
  };

  const shareViaNative = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          url: BROCHURE_SHARE_URL,
        });
      } catch {
        /* cancelled */
      }
    } else {
      handleCopyLink();
    }
  };

  return (
      <>
        <footer className="w-full bg-primary text-white overflow-hidden">
          <div className="max-w-7xl mx-auto px-6 py-5 md:py-12">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
              <div className="space-y-8">
                <div className="flex items-center gap-4">
                  <div className="h-[2px] w-12 bg-amber-600"></div>
                  <span className="text-xs uppercase tracking-widest text-gray-300 font-bold">
                  Get in Touch
                </span>
                  <div className="flex items-center gap-4">
                    <div className="h-[2px] w-12 bg-amber-600"></div>
                  </div>
                </div>

                <h2 className="text-white text-3xl md:text-4xl font-serif leading-tight">
                  Let&#39;s Explore Business &amp; Growth Opportunities
                </h2>

                <p className="text-gray-300 text-lg max-w-lg leading-relaxed">
                  I welcome conversations with business leaders, entrepreneurs,
                  investors and institutions seeking strategic advisory, market
                  intelligence, business expansion, funding facilitation and
                  collaborative growth opportunities.
                </p>

                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-white/10 rounded-lg backdrop-blur-sm">
                      <Mail size={20} className="text-amber-500" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 uppercase font-semibold">
                        Email
                      </p>
                      <a
                          href="mailto:reach@sundara-moorthy.com"
                          className="text-lg hover:text-amber-400 transition-colors"
                      >
                        reach@sundara-moorthy.com
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-white/10 rounded-lg backdrop-blur-sm">
                      <MessageCircle size={20} className="text-amber-500" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 uppercase font-semibold">
                        Whatsapp Channel
                      </p>
                      <a
                          href="https://whatsapp.com/channel/0029VbBzqZV3AzNRM1WRIR27"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-lg font-medium hover:text-amber-400 transition-colors"
                      >
                        Strategy &amp; Growth Insights
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-white/10 rounded-lg backdrop-blur-sm">
                      <Linkedin size={20} className="text-amber-500" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 uppercase font-semibold">
                        LinkedIn
                      </p>
                      <a
                          href="https://www.linkedin.com/in/sundaramoorthy-growth-advisor/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-lg font-medium hover:text-amber-400 transition-colors"
                      >
                        Connect on LinkedIn
                      </a>
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Link href="/contact">
                    <button className="flex items-center gap-3 bg-accent hover:bg-accent/90 text-white px-8 py-4 rounded-lg font-bold transition-all duration-300 group shadow-lg hover:shadow-xl">
                      Connect with me
                      <ArrowRight
                          size={18}
                          className="group-hover:translate-x-2 transition-transform duration-300"
                      />
                    </button>
                  </Link>

                  <button
                      type="button"
                      onClick={() => setOpen(true)}
                      className="flex items-center gap-3 bg-white/5 hover:bg-white/15 text-white px-6 py-4 rounded-lg font-bold transition-all duration-300 border border-amber-500/50 hover:border-amber-400"
                  >
                    <Download size={18} className="text-amber-400" />
                    Download Brochure
                  </button>
                </div>
              </div>

              <div className="lg:pl-12">
                <h2 className="text-white text-3xl md:text-4xl font-serif leading-tight pt-10">
                  Strategy &amp; Growth Advisor
                </h2>

                <p className="text-gray-300 text-lg max-w-lg leading-relaxed pt-5 py-2">
                  An independent strategy and business advisory professional based
                  in Chennai, with over 18 years of experience supporting
                  organisations across India and international markets.
                </p>
                <p className="text-gray-300 text-lg max-w-lg leading-relaxed pt-5 py-5">
                  I work with businesses, investors and institutions,
                  collaborating with select consulting firms, industry experts and
                  strategic partners to deliver solutions tailored to specific
                  business requirements.
                </p>
                <div className="bg-primary backdrop-blur-md border border-gray-700 p-4 rounded-2xl max-w-md shadow-2xl">
                  <div className="mb-6 flex items-center gap-4">
                    <div className="w-12 h-12 flex items-center justify-center rounded-full border-2 border-amber-500/30 bg-amber-500/10 text-amber-500">
                      <svg
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          className="w-6 h-6"
                      >
                        <path d="M12 2C6.477 2 2 6.477 2 12c0 1.821.487 3.53 1.338 5L2 22l5-1.338C8.47 21.513 10.179 22 12 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm0 18c-1.477 0-2.863-.404-4.053-1.106l-.291-.173-2.968.792.792-2.968-.173-.291C4.404 14.863 4 13.477 4 12c0-4.411 3.589-8 8-8s8 3.589 8 8-3.589 8-8 8z" />
                      </svg>
                    </div>
                    <h3 className="text-2xl text-white font-bold">
                      Areas of Engagement
                    </h3>
                  </div>

                  <ul className="space-y-6">
                    {[
                      "Strategy, market intelligence and business growth advisory",
                      "Market entry, investment facilitation and strategic partnerships",
                      "Industrial development, policy advisory and institutional collaboration",
                    ].map((item, idx) => (
                        <li key={idx} className="flex items-start gap-3">
                          <div className="mt-1 flex-shrink-0 w-6 h-6 rounded-full bg-amber-600 flex items-center justify-center">
                            <svg
                                className="w-3 h-3 text-white"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                              <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={3}
                                  d="M5 13l4 4L19 7"
                              />
                            </svg>
                          </div>
                          <span className="text-gray-200 font-medium text-lg">
                        {item}
                      </span>
                        </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-white/20 bg-gray-900/50 py-8">
            <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="flex items-center gap-4">
                <Link href="/" className="flex items-center gap-2 group">
                  <Image
                      src={Logo}
                      alt="Sundara Moorthy Logo"
                      width={30}
                      height={10}
                      className="object-contain transition-all duration-300 group-hover:scale-110"
                      priority
                  />
                </Link>
                <p className="text-sm text-gray-400">© 2026 S Sundara Moorthy.</p>
              </div>

              <p className="text-sm text-gray-400">
                Powered by{" "}
                <a
                    href="https://www.risva.app"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-amber-400"
                >
                  risva.app
                </a>
              </p>

              <div className="flex items-center gap-8">
                <a
                    href="/privacy-policy"
                    className="text-gray-400 hover:text-amber-400 transition-colors text-sm"
                >
                  Privacy Policy
                </a>

                <a
                    href="https://whatsapp.com/channel/0029VbBzqZV3AzNRM1WRIR27"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-400 hover:text-amber-400 transition-colors"
                >
                  <MessageCircle size={20} />
                </a>

                <a
                    href="https://www.linkedin.com/in/sundaramoorthy-growth-advisor/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-400 hover:text-amber-400 transition-colors"
                >
                  <Linkedin size={20} />
                </a>

                <a
                    href="https://www.facebook.com/profile.php?id=100064303444109"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-400 hover:text-amber-400 transition-colors"
                >
                  <Facebook size={20} />
                </a>

                <a
                    href="https://x.com/sundara_sethu"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-400 hover:text-amber-400 transition-colors"
                >
                  <Twitter size={20} />
                </a>
              </div>
            </div>
          </div>
        </footer>

        {open && (
            <div
                className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
                role="dialog"
                aria-modal="true"
                aria-labelledby="brochure-dialog-title"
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
                        id="brochure-dialog-title"
                        className="text-base sm:text-lg font-semibold text-primary leading-tight"
                    >
                      {downloaded
                          ? "Download ready"
                          : "Download Corporate Brochure"}
                    </h2>
                    <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 truncate">
                      Corporate Brochure 2026–27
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
                          If the file did not begin downloading, use the button below.
                        </p>

                        <div className="flex gap-3 mb-6">
                          <button
                              type="button"
                              onClick={() => triggerDownload(BROCHURE_DOWNLOAD_URL)}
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

                        <div className="w-full border-t border-border pt-5">
                          <div className="flex items-center justify-center gap-2 text-sm font-medium text-primary mb-3">
                            <Share2 size={16} />
                            Share this brochure
                          </div>
                          <p className="text-xs text-muted-foreground mb-4">
                            Anyone who opens the link will be asked for their details
                            before downloading.
                          </p>

                          <div className="flex items-center gap-2 bg-primary-light rounded-lg px-3 py-2 mb-4">
                            <input
                                readOnly
                                value={BROCHURE_SHARE_URL}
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
                          Please share a few details to download the brochure.
                        </p>

                        <div className="space-y-4">
                          <FooterField
                              label="Name"
                              id="brochure-name"
                              value={form.name}
                              onChange={(v) => updateField("name", v)}
                              error={errors.name}
                              placeholder="Your full name"
                              autoComplete="name"
                          />
                          <FooterField
                              label="Company Name"
                              id="brochure-company"
                              value={form.company}
                              onChange={(v) => updateField("company", v)}
                              error={errors.company}
                              placeholder="Your company"
                              autoComplete="organization"
                          />
                          <FooterField
                              label="Designation"
                              id="brochure-designation"
                              value={form.designation}
                              onChange={(v) => updateField("designation", v)}
                              error={errors.designation}
                              placeholder="e.g. Strategy Manager"
                              autoComplete="organization-title"
                          />
                          <FooterField
                              label="Contact Number"
                              id="brochure-contact"
                              type="tel"
                              value={form.contact}
                              onChange={(v) => updateField("contact", v)}
                              error={errors.contact}
                              placeholder="+91 98xxx xxxxx"
                              autoComplete="tel"
                          />
                          <FooterField
                              label="Email ID"
                              id="brochure-email"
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
      </>
  );
};

function FooterField({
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

export default Footer;