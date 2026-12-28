// app/admin/download-enquiry/page.jsx
"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Loader2,
  Search,
  FileText,
  Mail,
  Phone,
  Building2,
  User,
  Briefcase,
  Calendar,
  Download,
  X,
  RefreshCw,
  BookOpen,
  Trash2,
} from "lucide-react";
import { useApiMutation } from "@/app/hooks/useApiMutation";
import Layout from "@/app/components/sub_pages/Layout";
import * as XLSX from "xlsx";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
const LIST_URL = `${API_BASE}/project-inquiries/get`;
const DETAIL_URL = (id) => `${API_BASE}/project-inquiries/get/${id}`;
const DELETE_URL = (id) => `${API_BASE}/project-inquiries/delete/${id}`;

const DOWNLOAD_TYPES = ["brochure-download", "publication-download"];

export default function DownloadLeadsPage() {
  const [leads, setLeads] = useState([]);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [actionError, setActionError] = useState(null);

  const listMutation = useApiMutation({
    url: LIST_URL,
    method: "get",
  });

  const detailMutation = useApiMutation({
    url: DETAIL_URL,
    method: "get",
  });

  const deleteMutation = useApiMutation({
    url: DELETE_URL,
    method: "delete",
    onSuccessExtra: () => {
      setDeleteTarget(null);
      setActionError(null);
      // if the deleted lead's detail modal was open, close it
      if (selectedId !== null) setSelectedId(null);
      fetchAll(page, search);
    },
    onErrorExtra: (err) => {
      setActionError(
        err?.response?.data?.message || err?.message || "Failed to delete lead",
      );
    },
  });

  const fetchAll = useCallback(
    async (pageNum, searchTerm) => {
      setLoading(true);
      setError(null);
      try {
        const results = await Promise.all(
          DOWNLOAD_TYPES.map((type) => {
            const params = {
              page: pageNum,
              limit: 50,
              projectType: type,
            };
            if (searchTerm.trim()) params.search = searchTerm.trim();
            return listMutation.mutateAsync(params);
          }),
        );

        const merged = [];
        results.forEach((r) => {
          if (r?.success && Array.isArray(r.data)) {
            merged.push(...r.data);
          }
        });

        merged.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );
        setLeads(merged);
      } catch (err) {
        setError(
          err?.response?.data?.message ||
            err?.message ||
            "Failed to load leads",
        );
      } finally {
        setLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(() => {
    fetchAll(page, search);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search]);
  const handleExportExcel = () => {
    if (!leads.length) {
      setError("No data available to export.");
      return;
    }

    try {
      const exportData = leads.map((lead) => ({
        ID: lead.id || "",
        Name: lead.name || "",
        Email: lead.email || "",
        Phone: lead.phone || "",
        Company: lead.company || "",
        Designation: lead.customData?.designation || "",
        "Download Type":
          lead.projectType === "brochure-download" ? "Brochure" : "Publication",
        "Publication Title":
          lead.customData?.publicationTitle ||
          (lead.projectType === "brochure-download"
            ? "Corporate Brochure"
            : ""),
        "Created Date": lead.createdAt
          ? new Date(lead.createdAt).toLocaleString("en-IN")
          : "",
      }));

      const worksheet = XLSX.utils.json_to_sheet(exportData);

      // Set Excel column widths
      worksheet["!cols"] = [
        { wch: 25 },
        { wch: 25 },
        { wch: 32 },
        { wch: 18 },
        { wch: 30 },
        { wch: 22 },
        { wch: 18 },
        { wch: 35 },
        { wch: 22 },
      ];

      const workbook = XLSX.utils.book_new();

      XLSX.utils.book_append_sheet(workbook, worksheet, "Download Requests");

      const today = new Date().toISOString().split("T")[0];

      XLSX.writeFile(workbook, `publications-download-leads-${today}.xlsx`);
    } catch (err) {
      console.error("Excel export error:", err);
      setError("Failed to export Excel file.");
    }
  };
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const openDetail = (id) => {
    setSelectedId(id);
    detailMutation.mutate({ id });
  };

  const closeDetail = () => {
    setSelectedId(null);
  };

  const askDelete = (lead) => {
    setActionError(null);
    setDeleteTarget(lead);
  };

  const closeDeleteDialog = () => {
    if (deleteMutation.isPending) return;
    setDeleteTarget(null);
    setActionError(null);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate({ id: deleteTarget.id });
  };

  const selectedLead =
    selectedId !== null && detailMutation.data?.success
      ? detailMutation.data.data
      : null;

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        <div className="container-wide py-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-semibold text-primary">
                Download Requests
              </h1>
              <p className="text-muted-foreground mt-1">
                Downloads of the corporate brochure and publications
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleExportExcel}
                disabled={loading || leads.length === 0}
                className="btn-primary inline-flex items-center gap-2 disabled:opacity-50"
              >
                <Download size={16} />
                Export Excel
              </button>

              <button
                type="button"
                onClick={() => fetchAll(page, search)}
                className="btn-outline-primary inline-flex items-center gap-2"
                disabled={loading}
              >
                <RefreshCw
                  size={16}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="flex flex-col sm:flex-row gap-3 mb-6"
          >
            <div className="relative flex-1">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by name, email, company, phone…"
                className="input-primary w-full pl-9 text-sm"
              />
            </div>
            <button type="submit" className="btn-primary text-sm px-5">
              Search
            </button>
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  setSearch("");
                  setPage(1);
                }}
                className="btn-outline-primary text-sm px-5"
              >
                Clear
              </button>
            )}
          </form>

          {error && (
            <p className="mb-4 text-sm text-destructive bg-destructive/10 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          {loading ? (
            <div className="card flex items-center justify-center py-16">
              <Loader2 className="animate-spin text-primary" size={28} />
            </div>
          ) : leads.length === 0 ? (
            <div className="card text-center py-16">
              <FileText
                size={48}
                className="mx-auto text-muted-foreground/40 mb-3"
              />
              <h3 className="text-lg font-semibold text-primary mb-1">
                No leads yet
              </h3>
              <p className="text-muted-foreground">
                Brochure and publication downloads will appear here.
              </p>
            </div>
          ) : (
            <div className="card p-0 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-primary-light/60 text-left">
                    <tr>
                      <th className="px-4 py-3 font-medium text-primary">
                        Name
                      </th>
                      <th className="px-4 py-3 font-medium text-primary">
                        Company
                      </th>
                      <th className="px-4 py-3 font-medium text-primary">
                        Type
                      </th>
                      <th className="px-4 py-3 font-medium text-primary">
                        Item
                      </th>
                      <th className="px-4 py-3 font-medium text-primary">
                        Email
                      </th>
                      <th className="px-4 py-3 font-medium text-primary">
                        Date
                      </th>
                      <th className="px-4 py-3 font-medium text-primary text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {leads.map((lead) => {
                      const isBrochure =
                        lead.projectType === "brochure-download";
                      return (
                        <tr key={lead.id} className="border-t border-border">
                          <td className="px-4 py-3">
                            <p className="font-medium text-primary">
                              {lead.name}
                            </p>
                            {lead.customData?.designation && (
                              <p className="text-xs text-muted-foreground">
                                {lead.customData.designation}
                              </p>
                            )}
                          </td>
                          <td className="px-4 py-3 text-secondary">
                            {lead.company || "—"}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${
                                isBrochure
                                  ? "bg-accent-light text-accent-foreground"
                                  : "bg-primary-light text-primary"
                              }`}
                            >
                              {isBrochure ? (
                                <>
                                  <BookOpen size={11} /> Brochure
                                </>
                              ) : (
                                <>
                                  <FileText size={11} /> Publication
                                </>
                              )}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-secondary">
                            <p className="line-clamp-1">
                              {lead.customData?.publicationTitle ||
                                (isBrochure ? "Corporate Brochure" : "—")}
                            </p>
                          </td>
                          <td className="px-4 py-3 text-secondary">
                            <a
                              href={`mailto:${lead.email}`}
                              className="hover:text-accent transition-colors"
                            >
                              {lead.email}
                            </a>
                          </td>
                          <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                            {formatDate(lead.createdAt)}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => openDetail(lead.id)}
                                className="text-accent text-sm font-medium hover:underline"
                              >
                                View
                              </button>
                              <button
                                type="button"
                                onClick={() => askDelete(lead)}
                                className="text-secondary hover:text-destructive transition-colors"
                                aria-label="Delete lead"
                                title="Delete lead"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Detail modal */}
        {selectedId !== null && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="lead-detail-title"
          >
            <button
              type="button"
              onClick={closeDetail}
              className="absolute inset-0 bg-primary/70 backdrop-blur-sm cursor-default"
              aria-label="Close"
              tabIndex={-1}
            />
            <div className="relative z-10 w-full max-w-lg bg-card rounded-2xl shadow-medium border border-border max-h-[90vh] flex flex-col overflow-hidden">
              <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-border">
                <h2
                  id="lead-detail-title"
                  className="text-lg font-semibold text-primary"
                >
                  Lead details
                </h2>
                <button
                  type="button"
                  onClick={closeDetail}
                  className="p-2 rounded-lg text-secondary hover:text-primary hover:bg-primary-light transition-colors"
                  aria-label="Close"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="px-6 py-5 overflow-y-auto">
                {detailMutation.isPending ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="animate-spin text-primary" size={24} />
                  </div>
                ) : detailMutation.isError ? (
                  <p className="text-sm text-destructive bg-destructive/10 rounded-lg px-3 py-2">
                    Failed to load details. Please try again.
                  </p>
                ) : selectedLead ? (
                  <div className="space-y-4">
                    <DetailRow
                      icon={<User size={16} />}
                      label="Name"
                      value={selectedLead.name}
                    />
                    <DetailRow
                      icon={<Mail size={16} />}
                      label="Email"
                      value={selectedLead.email}
                      href={`mailto:${selectedLead.email}`}
                    />
                    <DetailRow
                      icon={<Building2 size={16} />}
                      label="Company"
                      value={selectedLead.company || "—"}
                    />
                    <DetailRow
                      icon={<Briefcase size={16} />}
                      label="Designation"
                      value={selectedLead.customData?.designation || "—"}
                    />
                    <DetailRow
                      icon={<Phone size={16} />}
                      label="Contact Number"
                      value={selectedLead.phone || "—"}
                      href={
                        selectedLead.phone
                          ? `tel:${selectedLead.phone}`
                          : undefined
                      }
                    />
                    <DetailRow
                      icon={
                        selectedLead.projectType === "brochure-download" ? (
                          <BookOpen size={16} />
                        ) : (
                          <FileText size={16} />
                        )
                      }
                      label="Downloaded item"
                      value={
                        selectedLead.customData?.publicationTitle ||
                        (selectedLead.projectType === "brochure-download"
                          ? "Corporate Brochure"
                          : "—")
                      }
                    />
                    <DetailRow
                      icon={<Calendar size={16} />}
                      label="Downloaded on"
                      value={formatDateTime(selectedLead.createdAt)}
                    />
                    <div className="pt-3 border-t border-border">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">
                        Type
                      </p>
                      <p className="text-sm text-primary">
                        {selectedLead.projectType}
                      </p>
                    </div>

                    <div className="pt-4 flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          const lead = selectedLead;
                          closeDetail();
                          askDelete(lead);
                        }}
                        className="inline-flex items-center gap-2 text-sm text-destructive hover:underline"
                      >
                        <Trash2 size={15} />
                        Delete lead
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        )}

        {/* Delete confirmation dialog */}
        {deleteTarget && (
          <div
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-dialog-title"
          >
            <button
              type="button"
              onClick={closeDeleteDialog}
              className="absolute inset-0 bg-primary/70 backdrop-blur-sm cursor-default"
              aria-label="Close"
              tabIndex={-1}
            />
            <div className="relative z-10 w-full max-w-md bg-card rounded-2xl shadow-medium border border-border overflow-hidden">
              <div className="px-6 py-5">
                <h2
                  id="delete-dialog-title"
                  className="text-lg font-semibold text-primary mb-2"
                >
                  Delete this lead?
                </h2>
                <p className="text-sm text-muted-foreground">
                  This will permanently remove the download request from{" "}
                  <span className="font-medium text-primary">
                    {deleteTarget.name}
                  </span>
                  {deleteTarget.email ? ` (${deleteTarget.email})` : ""}. This
                  action cannot be undone.
                </p>

                {actionError && (
                  <p className="mt-4 text-sm text-destructive bg-destructive/10 rounded-lg px-3 py-2">
                    {actionError}
                  </p>
                )}

                <div className="flex gap-3 mt-6">
                  <button
                    type="button"
                    onClick={closeDeleteDialog}
                    disabled={deleteMutation.isPending}
                    className="btn-outline-primary flex-1 inline-flex items-center justify-center gap-2 text-sm disabled:opacity-40"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={confirmDelete}
                    disabled={deleteMutation.isPending}
                    className="flex-1 inline-flex items-center justify-center gap-2 text-sm px-4 py-3 rounded-lg bg-destructive text-destructive-foreground font-medium hover:opacity-90 transition-all duration-200 shadow-soft disabled:opacity-60"
                  >
                    {deleteMutation.isPending ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Deleting…
                      </>
                    ) : (
                      <>
                        <Trash2 size={16} />
                        Delete
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}

function DetailRow({ icon, label, value, href }) {
  return (
    <div className="flex items-start gap-3">
      <span className="text-muted-foreground mt-0.5">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          {label}
        </p>
        {href ? (
          <a
            href={href}
            className="text-sm text-primary hover:text-accent transition-colors break-words"
          >
            {value}
          </a>
        ) : (
          <p className="text-sm text-primary break-words">{value}</p>
        )}
      </div>
    </div>
  );
}

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "—";
  }
}

function formatDateTime(iso) {
  try {
    return new Date(iso).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "—";
  }
}
