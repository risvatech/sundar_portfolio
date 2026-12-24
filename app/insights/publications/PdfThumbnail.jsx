// app/resources/brochures/PdfThumbnail.jsx
"use client";

import { useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import { FileText } from "lucide-react";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

// Worker served from /public/pdf.worker.min.mjs
pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

export default function PdfThumbnail({ url, title }) {
  const [failed, setFailed] = useState(false);
  const [containerWidth, setContainerWidth] = useState(0);

  return (
    <div
      className="relative w-full h-full"
      ref={(el) => {
        if (el) setContainerWidth(el.clientWidth);
      }}
    >
      {failed ? (
        <div className="flex flex-col items-center justify-center w-full h-full text-primary/40">
          <FileText size={64} strokeWidth={1.2} />
          <span className="mt-3 text-xs font-medium tracking-wide uppercase">
            Preview unavailable
          </span>
        </div>
      ) : (
        <Document
          file={url}
          onLoadError={() => setFailed(true)}
          loading={
            <div className="flex items-center justify-center w-full h-full text-primary/40">
              <FileText size={64} strokeWidth={1.2} />
            </div>
          }
          error={null}
        >
          <Page
            pageNumber={1}
            width={containerWidth || 400}
            renderTextLayer={false}
            renderAnnotationLayer={false}
            className="pointer-events-none select-none"
          />
        </Document>
      )}
      <span className="sr-only">{title} — first page preview</span>
    </div>
  );
}
