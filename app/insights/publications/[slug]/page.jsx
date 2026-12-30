// app/insights/publications/[slug]/page.jsx
"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useApiMutation } from "@/app/hooks/useApiMutation";
import PublicationDetailClient from "./PublicationDetailClient";

const API_BASE =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
const LIST_URL = `${API_BASE}/publications/list?published=true`;

export default function PublicationDetailPage() {
    const params = useParams();
    const slug = params?.slug;

    const [publication, setPublication] = useState(null);
    const [related, setRelated] = useState([]);
    const [loading, setLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);

    const listMutation = useApiMutation({ url: LIST_URL, method: "get" });

    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const res = await listMutation.mutateAsync({});
                if (cancelled) return;

                const items = res?.data || [];
                const match =
                    items.find(
                        (p) => p.slug === slug || String(p.id) === String(slug),
                    ) || null;

                if (!match) {
                    setNotFound(true);
                    return;
                }

                setPublication(match);
                setRelated(items.filter((p) => p.id !== match.id).slice(0, 3));
            } catch (err) {
                console.error("Failed to load publication:", err);
                setNotFound(true);
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();
        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [slug]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="animate-spin text-primary" size={28} />
            </div>
        );
    }

    if (notFound || !publication) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center text-center px-4">
                <h1 className="text-2xl font-semibold text-primary mb-2">
                    Publication not found
                </h1>
                <p className="text-muted-foreground">
                    The publication you're looking for doesn't exist or has been removed.
                </p>
            </div>
        );
    }

    return (
        <PublicationDetailClient
            publication={publication}
            relatedPublications={related}
        />
    );
}