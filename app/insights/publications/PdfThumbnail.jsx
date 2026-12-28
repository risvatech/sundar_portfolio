// app/resources/brochures/PdfThumbnail.jsx
"use client";

import { useState } from "react";
import { FileText } from "lucide-react";

/**
 * Static first-page image thumbnail.
 * No PDF parsing, no react-pdf, no server-side work.
 *
 * Pass `thumbnailUrl` pointing to a pre-rendered image in /public,
 * e.g. "/download-enquiry/india-eu-fta-page1.webp".
 * Falls back to an icon if the image fails to load.
 */
export default function PdfThumbnail({ url, title, thumbnailUrl }) {
    const [failed, setFailed] = useState(false);
    const src = thumbnailUrl || url;

    return (
        <div className="relative w-full h-full">
            {failed ? (
                <div className="flex flex-col items-center justify-center w-full h-full text-primary/40">
                    <FileText size={64} strokeWidth={1.2} />
                    <span className="mt-3 text-xs font-medium tracking-wide uppercase">
            Preview unavailable
          </span>
                </div>
            ) : (
                <img
                    src={src}
                    alt={`${title} — first page preview`}
                    loading="lazy"
                    decoding="async"
                    onError={() => setFailed(true)}
                    className="w-full h-full object-cover object-top pointer-events-none select-none"
                />
            )}
            <span className="sr-only">{title} — first page preview</span>
        </div>
    );
}