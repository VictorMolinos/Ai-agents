"use client";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { TopBar } from "@/components/layout/TopBar";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StatCard } from "@/components/ui/StatCard";
import { mockLeads, mockProperties, mockAds, mockAgencies } from "@/lib/mock-data";
import { formatCurrency, formatDate, statusColors, cn } from "@/lib/utils";
import type { Lead, LeadStatus } from "@/lib/types";
import {
  Users,
  TrendingUp,
  Phone,
  Mail,
  X,
  Plus,
  Filter,
  ChevronDown,
  MessageSquare,
  Facebook,
  CheckCircle,
  XCircle,
} from "lucide-react";

const statusOrder: LeadStatus[] = [
  "new",
  "contacted",
  "qualified",
  "proposal",
  "closed",
  "lost",
];

export default function LeadsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const agencyId = user?.agencyId;

  const allLeads = isAdmin
    ? mockLeads
    : mockLeads.filter((l) => l.agencyId === agencyId);

  const [statusFilter, setStatusFilter] = useState<LeadStatus | "all">("all");
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [viewMode, setViewMode] = useState<"table" | "kanban">("table");

  const filtered =
    statusFilter === "all"
      ? allLeads
      : allLeads.filter((l) => l.status === statusFilter);

  // Stats
  const closedLeads = allLeads.filter((l) => l.status === "closed");
  const newLeads = allLeads.filter((l) => l.status === "new");
  const qualifiedLeads = allLeads.filter((l) => l.status === "qualified");
  const totalBudget = allLeads.reduce((s, l) => s + (l.budget ?? 0), 0);

  const getProperty = (id?: string) =>
    id ? mockProperties.find((p) => p.id === id) : null;
  const getAd = (id?: string) =>
    id ? mockAds.find((a) => a.id === id) : null;
  const getAgencyName = (id: string) =>
    mockAgencies.find((a) => a.id === id)?.name ?? id;

  return (
    <div className="flex flex-col min-h-full">
      <TopBar title="Lead Tracking" subtitle="Manage and follow up on all leads" />

      <div className="flex-1 p-8 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Leads"
            value={allLeads.length}
            icon={<Users className="w-5 h-5" />}
            color="indigo"
          />
          <StatCard
            title="New Leads"
            value={newLeads.length}
            sub="need follow up"
            icon={<TrendingUp className="w-5 h-5" />}
            color="purple"
          />
          <StatCard
            title="Qualified"
            value={qualifiedLeads.length}
            sub="high intent"
            icon={<CheckCircle className="w-5 h-5" />}
            color="green"
          />
          <StatCard
            title="Closed Deals"
            value={closedLeads.length}
            sub="converted"
            icon={<CheckCircle className="w-5 h-5" />}
            color="blue"
          />
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 flex-wrap">
            {(["all", ...statusOrder] as const).map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={cn(
                  "px-3 py-1.5 rounded-full text-xs font-medium transition-colors border",
                  statusFilter === s
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-white text-gray-600 border-gray-200 hover:border-indigo-300"
                )}
              >
                {s} ({s === "all" ? allLeads.length : allLeads.filter((l) => l.status === s).length})
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <Button
              variant={viewMode === "table" ? "primary" : "secondary"}
              size="sm"
              onClick={() => setViewMode("table")}
            >
              Table
            </Button>
            <Button
              variant={viewMode === "kanban" ? "primary" : "secondary"}
              size="sm"
              onClick={() => setViewMode("kanban")}
            >
              Kanban
            </Button>
          </div>
        </div>

        {/* Kanban View */}
        {viewMode === "kanban" && (
          <div className="overflow-x-auto pb-4">
            <div className="flex gap-4" style={{ minWidth: "900px" }}>
              {statusOrder.map((status) => {
                const statusLeads = allLeads.filter((l) => l.status === status);
                return (
                  <div key={status} className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-3">
                      <span
                        className={cn(
                          "px-2.5 py-1 rounded-full text-xs font-medium",
                          statusColors[status]
                        )}
                      >
                        {status}
                      </span>
                      <span className="text-xs text-gray-400">
                        {statusLeads.length}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {statusLeads.map((lead) => (
                        <div
                          key={lead.id}
                          onClick={() => setSelectedLead(lead)}
                          className="bg-white rounded-xl border border-gray-200 p-3 cursor-pointer hover:border-indigo-200 hover:shadow-sm transition-all"
                        >
                          <p className="font-medium text-gray-900 text-sm">
                            {lead.name}
                          </p>
                          <p className="text-xs text-gray-400 mt-0.5">
                            {lead.email}
                          </p>
                          {lead.budget && (
                            <p className="text-xs font-semibold text-indigo-600 mt-1">
                              {formatCurrency(lead.budget, true)}
                            </p>
                          )}
                          <div className="flex items-center gap-1 mt-2">
                            <span className="text-xs text-gray-400">
                              {lead.source.replace("_", " ")}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Table View */}
        {viewMode === "table" && (
          <Card>
            <CardHeader className="flex items-center justify-between">
              <CardTitle>
                Leads{" "}
                <span className="text-gray-400 font-normal text-sm ml-1">
                  ({filtered.length})
                </span>
              </CardTitle>
            </CardHeader>
            <CardBody className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 text-xs text-gray-500 font-medium bg-gray-50">
                      <th className="px-6 py-3 text-left">Contact</th>
                      {isAdmin && (
                        <th className="px-6 py-3 text-left">Agency</th>
                      )}
                      <th className="px-6 py-3 text-left">Status</th>
                      <th className="px-6 py-3 text-left">Source</th>
                      <th className="px-6 py-3 text-left">Property</th>
                      <th className="px-6 py-3 text-right">Budget</th>
                      <th className="px-6 py-3 text-left">Date</th>
                      <th className="px-6 py-3 text-left">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((lead) => {
                      const property = getProperty(lead.propertyId);
                      return (
                        <tr
                          key={lead.id}
                          className="border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer"
                          onClick={() => setSelectedLead(lead)}
                        >
                          <td className="px-6 py-4">
                            <p className="font-medium text-gray-900">
                              {lead.name}
                            </p>
                            <p className="text-xs text-gray-400">{lead.email}</p>
                          </td>
                          {isAdmin && (
                            <td className="px-6 py-4 text-xs text-gray-600">
                              {getAgencyName(lead.agencyId)}
                            </td>
                          )}
                          <td className="px-6 py-4">
                            <span
                              className={cn(
                                "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium",
                                statusColors[lead.status]
                              )}
                            >
                              {lead.status}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="flex items-center gap-1 text-xs text-gray-500">
                              {lead.source === "meta_ad" && (
                                <Facebook className="w-3 h-3 text-blue-500" />
                              )}
                              {lead.source.replace("_", " ")}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-xs text-gray-600">
                            {property ? (
                              <span className="truncate max-w-[140px] block">
                                {property.title}
                              </span>
                            ) : (
                              "—"
                            )}
                          </td>
                          <td className="px-6 py-4 text-right font-medium text-gray-900">
                            {lead.budget
                              ? formatCurrency(lead.budget, true)
                              : "—"}
                          </td>
                          <td className="px-6 py-4 text-xs text-gray-400">
                            {formatDate(lead.createdAt)}
                          </td>
                          <td
                            className="px-6 py-4"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="flex items-center gap-1">
                              <a
                                href={`tel:${lead.phone}`}
                                className="p-1.5 rounded-lg hover:bg-green-50 text-green-600 transition-colors"
                                title="Call"
                              >
                                <Phone className="w-3.5 h-3.5" />
                              </a>
                              <a
                                href={`mailto:${lead.email}`}
                                className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors"
                                title="Email"
                              >
                                <Mail className="w-3.5 h-3.5" />
                              </a>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardBody>
          </Card>
        )}
      </div>

      {/* Lead Detail Modal */}
      {selectedLead && (
        <LeadModal
          lead={selectedLead}
          property={getProperty(selectedLead.propertyId) ?? undefined}
          ad={getAd(selectedLead.adId) ?? undefined}
          agencyName={isAdmin ? getAgencyName(selectedLead.agencyId) : undefined}
          onClose={() => setSelectedLead(null)}
        />
      )}
    </div>
  );
}

function LeadModal({
  lead,
  property,
  ad,
  agencyName,
  onClose,
}: {
  lead: Lead;
  property?: ReturnType<typeof mockProperties.find>;
  ad?: ReturnType<typeof mockAds.find>;
  agencyName?: string;
  onClose: () => void;
}) {
  const [status, setStatus] = useState<LeadStatus>(lead.status);
  const [notes, setNotes] = useState(lead.notes);

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-bold text-gray-900 text-lg">Lead Details</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Contact */}
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-lg">
              {lead.name[0]}
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-base">{lead.name}</h3>
              <p className="text-sm text-gray-500">{lead.email}</p>
              <p className="text-sm text-gray-500">{lead.phone}</p>
            </div>
          </div>

          {/* Status selector */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-2">
              PIPELINE STATUS
            </label>
            <div className="flex flex-wrap gap-2">
              {(["new", "contacted", "qualified", "proposal", "closed", "lost"] as LeadStatus[]).map(
                (s) => (
                  <button
                    key={s}
                    onClick={() => setStatus(s)}
                    className={cn(
                      "px-3 py-1.5 rounded-full text-xs font-medium transition-colors border",
                      status === s
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "bg-white text-gray-600 border-gray-200 hover:border-indigo-300"
                    )}
                  >
                    {s}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Details grid */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Source", value: lead.source.replace("_", " ") },
              { label: "Budget", value: lead.budget ? formatCurrency(lead.budget) : "—" },
              { label: "Created", value: formatDate(lead.createdAt) },
              { label: "Updated", value: formatDate(lead.updatedAt) },
            ].map(({ label, value }) => (
              <div key={label} className="bg-gray-50 rounded-xl p-3">
                <p className="text-xs text-gray-500">{label}</p>
                <p className="font-medium text-gray-900 text-sm mt-0.5">{value}</p>
              </div>
            ))}
          </div>

          {/* Property */}
          {property && (
            <div className="bg-indigo-50 rounded-xl p-4">
              <p className="text-xs font-semibold text-indigo-500 mb-1">
                INTERESTED PROPERTY
              </p>
              <p className="font-bold text-gray-900 text-sm">{property.title}</p>
              <p className="text-sm text-indigo-700 font-semibold">
                {formatCurrency(property.price)}
              </p>
            </div>
          )}

          {/* Ad source */}
          {ad && (
            <div className="bg-blue-50 rounded-xl p-4">
              <p className="text-xs font-semibold text-blue-500 mb-1">
                FROM CAMPAIGN
              </p>
              <p className="font-medium text-gray-900 text-sm">{ad.name}</p>
            </div>
          )}

          {agencyName && (
            <p className="text-xs text-gray-400">Agency: {agencyName}</p>
          )}

          {/* Notes */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-2">
              NOTES
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Add notes..."
            />
          </div>

          <div className="flex gap-3">
            <Button className="flex-1">Save Changes</Button>
            <a
              href={`mailto:${lead.email}`}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium border border-indigo-300 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
            >
              <Mail className="w-4 h-4" /> Email
            </a>
            <a
              href={`tel:${lead.phone}`}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium border border-green-300 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
            >
              <Phone className="w-4 h-4" /> Call
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
