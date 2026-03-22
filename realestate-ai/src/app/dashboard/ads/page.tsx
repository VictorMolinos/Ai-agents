"use client";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { TopBar } from "@/components/layout/TopBar";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StatCard } from "@/components/ui/StatCard";
import { mockAds, mockProperties, mockAgencies } from "@/lib/mock-data";
import {
  formatCurrency,
  formatNumber,
  formatDate,
  statusColors,
  cn,
} from "@/lib/utils";
import type { MetaAd, AdStatus } from "@/lib/types";
import {
  Megaphone,
  DollarSign,
  Users,
  TrendingUp,
  Plus,
  Play,
  Pause,
  Eye,
  Filter,
  Facebook,
  Instagram,
  X,
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

function statusVariant(status: AdStatus) {
  const map: Record<AdStatus, string> = {
    active: "bg-green-100 text-green-800",
    paused: "bg-yellow-100 text-yellow-800",
    draft: "bg-gray-100 text-gray-700",
    completed: "bg-blue-100 text-blue-800",
  };
  return map[status] ?? "bg-gray-100 text-gray-700";
}

export default function AdsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const agencyId = user?.agencyId;

  const allAds = isAdmin ? mockAds : mockAds.filter((a) => a.agencyId === agencyId);

  const [filter, setFilter] = useState<"all" | AdStatus>("all");
  const [selectedAd, setSelectedAd] = useState<MetaAd | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const filtered =
    filter === "all" ? allAds : allAds.filter((a) => a.status === filter);

  const totalSpent = allAds.reduce((s, a) => s + a.spent, 0);
  const totalLeads = allAds.reduce((s, a) => s + a.leads, 0);
  const totalImpressions = allAds.reduce((s, a) => s + a.impressions, 0);
  const activeCount = allAds.filter((a) => a.status === "active").length;

  // Chart data: leads per ad
  const chartData = allAds
    .sort((a, b) => b.leads - a.leads)
    .slice(0, 6)
    .map((a) => ({
      name: a.name.split(" — ")[0].slice(0, 20),
      leads: a.leads,
      clicks: a.clicks,
      spent: a.spent,
    }));

  const getAgencyName = (id: string) =>
    mockAgencies.find((a) => a.id === id)?.name ?? id;

  const getPropertyTitle = (id?: string) =>
    id ? mockProperties.find((p) => p.id === id)?.title ?? "—" : "—";

  return (
    <div className="flex flex-col min-h-full">
      <TopBar title="Meta Ads Manager" subtitle="Manage your Facebook & Instagram campaigns" />

      <div className="flex-1 p-8 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Active Campaigns"
            value={activeCount}
            sub={`${allAds.length} total`}
            icon={<Megaphone className="w-5 h-5" />}
            color="indigo"
          />
          <StatCard
            title="Total Ad Spend"
            value={formatCurrency(totalSpent, true)}
            icon={<DollarSign className="w-5 h-5" />}
            color="orange"
          />
          <StatCard
            title="Leads Generated"
            value={formatNumber(totalLeads)}
            icon={<Users className="w-5 h-5" />}
            color="green"
          />
          <StatCard
            title="Impressions"
            value={formatNumber(totalImpressions)}
            icon={<Eye className="w-5 h-5" />}
            color="blue"
          />
        </div>

        {/* Chart + Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Leads per Campaign</CardTitle>
            </CardHeader>
            <CardBody>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={chartData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis dataKey="name" type="category" tick={{ fontSize: 10 }} width={120} />
                  <Tooltip
                    contentStyle={{ borderRadius: "8px", border: "1px solid #e5e7eb", fontSize: 12 }}
                  />
                  <Bar dataKey="leads" fill="#6366f1" radius={[0, 4, 4, 0]} name="Leads" />
                </BarChart>
              </ResponsiveContainer>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardBody className="space-y-3">
              <Button
                className="w-full justify-start"
                onClick={() => setShowCreateModal(true)}
              >
                <Plus className="w-4 h-4" /> New Campaign
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <TrendingUp className="w-4 h-4" /> Generate AI Copy
              </Button>
              <div className="pt-2 border-t border-gray-100">
                <p className="text-xs font-medium text-gray-500 mb-2">Filter by status</p>
                <div className="flex flex-wrap gap-2">
                  {(["all", "active", "paused", "draft", "completed"] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => setFilter(s)}
                      className={cn(
                        "px-3 py-1 rounded-full text-xs font-medium transition-colors border",
                        filter === s
                          ? "bg-indigo-600 text-white border-indigo-600"
                          : "bg-white text-gray-600 border-gray-200 hover:border-indigo-300"
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Ads Table */}
        <Card>
          <CardHeader className="flex items-center justify-between">
            <CardTitle>
              Campaigns{" "}
              <span className="text-gray-400 font-normal text-sm ml-1">
                ({filtered.length})
              </span>
            </CardTitle>
            <Button size="sm" onClick={() => setShowCreateModal(true)}>
              <Plus className="w-3.5 h-3.5" /> New Campaign
            </Button>
          </CardHeader>
          <CardBody className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-xs text-gray-500 font-medium bg-gray-50">
                    <th className="px-6 py-3 text-left">Campaign</th>
                    {isAdmin && <th className="px-6 py-3 text-left">Agency</th>}
                    <th className="px-6 py-3 text-left">Status</th>
                    <th className="px-6 py-3 text-left">Placement</th>
                    <th className="px-6 py-3 text-right">Budget</th>
                    <th className="px-6 py-3 text-right">Spent</th>
                    <th className="px-6 py-3 text-right">Impressions</th>
                    <th className="px-6 py-3 text-right">Clicks</th>
                    <th className="px-6 py-3 text-right">CTR</th>
                    <th className="px-6 py-3 text-right">Leads</th>
                    <th className="px-6 py-3 text-right">CPL</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((ad) => (
                    <tr
                      key={ad.id}
                      className="border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer"
                      onClick={() => setSelectedAd(ad)}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={ad.imageUrl}
                              alt=""
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 leading-tight">
                              {ad.name}
                            </p>
                            <p className="text-xs text-gray-400">{ad.objective.replace("_", " ")}</p>
                          </div>
                        </div>
                      </td>
                      {isAdmin && (
                        <td className="px-6 py-4 text-gray-600 text-xs">
                          {getAgencyName(ad.agencyId)}
                        </td>
                      )}
                      <td className="px-6 py-4">
                        <span
                          className={cn(
                            "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium",
                            statusVariant(ad.status)
                          )}
                        >
                          {ad.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1">
                          {(ad.placement === "facebook" || ad.placement === "both") && (
                            <Facebook className="w-3.5 h-3.5 text-blue-600" />
                          )}
                          {(ad.placement === "instagram" || ad.placement === "both") && (
                            <Instagram className="w-3.5 h-3.5 text-pink-500" />
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right text-gray-700">
                        {formatCurrency(ad.budget, true)}
                      </td>
                      <td className="px-6 py-4 text-right text-gray-700">
                        {formatCurrency(ad.spent, true)}
                      </td>
                      <td className="px-6 py-4 text-right text-gray-600">
                        {formatNumber(ad.impressions)}
                      </td>
                      <td className="px-6 py-4 text-right text-gray-600">
                        {formatNumber(ad.clicks)}
                      </td>
                      <td className="px-6 py-4 text-right text-gray-700">
                        {ad.ctr}%
                      </td>
                      <td className="px-6 py-4 text-right font-semibold text-indigo-700">
                        {ad.leads}
                      </td>
                      <td className="px-6 py-4 text-right text-gray-600">
                        ${ad.cpl.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div
                          className="flex items-center justify-end gap-1"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {ad.status === "active" ? (
                            <button className="p-1.5 rounded-lg hover:bg-yellow-50 text-yellow-600 transition-colors">
                              <Pause className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <button className="p-1.5 rounded-lg hover:bg-green-50 text-green-600 transition-colors">
                              <Play className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors"
                            onClick={() => setSelectedAd(ad)}
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Ad Detail Modal */}
      {selectedAd && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="font-bold text-gray-900 text-lg">Campaign Details</h2>
              <button
                onClick={() => setSelectedAd(null)}
                className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <div className="p-6 space-y-6">
              {/* Image + Status */}
              <div className="flex gap-4">
                <div className="w-28 h-28 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedAd.imageUrl}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-base">{selectedAd.name}</h3>
                  <p className="text-sm text-gray-500 mt-0.5">
                    {selectedAd.objective.replace(/_/g, " ")}
                  </p>
                  <span
                    className={cn(
                      "mt-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium",
                      statusVariant(selectedAd.status)
                    )}
                  >
                    {selectedAd.status}
                  </span>
                  {isAdmin && (
                    <p className="text-xs text-gray-400 mt-1">
                      {getAgencyName(selectedAd.agencyId)}
                    </p>
                  )}
                </div>
              </div>

              {/* Ad Copy */}
              <div className="bg-gray-50 rounded-xl p-4 space-y-2">
                <p className="text-xs font-semibold text-gray-500 uppercase">Ad Copy</p>
                <p className="font-bold text-gray-900">{selectedAd.headline}</p>
                <p className="text-sm text-gray-700">{selectedAd.body}</p>
              </div>

              {/* Metrics */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Impressions", value: formatNumber(selectedAd.impressions) },
                  { label: "Clicks", value: formatNumber(selectedAd.clicks) },
                  { label: "CTR", value: `${selectedAd.ctr}%` },
                  { label: "Leads", value: selectedAd.leads },
                  { label: "CPL", value: `$${selectedAd.cpl.toFixed(2)}` },
                  { label: "Spent / Budget", value: `${formatCurrency(selectedAd.spent, true)} / ${formatCurrency(selectedAd.budget, true)}` },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-gray-50 rounded-xl p-3">
                    <p className="text-xs text-gray-500">{label}</p>
                    <p className="font-bold text-gray-900 text-sm mt-0.5">{value}</p>
                  </div>
                ))}
              </div>

              {/* Property link */}
              {selectedAd.propertyId && (
                <div className="text-sm text-gray-600">
                  <span className="font-medium">Linked property: </span>
                  {getPropertyTitle(selectedAd.propertyId)}
                </div>
              )}

              {/* Dates */}
              <div className="text-xs text-gray-400 flex gap-4">
                <span>Started: {formatDate(selectedAd.startDate)}</span>
                {selectedAd.endDate && (
                  <span>Ended: {formatDate(selectedAd.endDate)}</span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Campaign Modal */}
      {showCreateModal && (
        <CreateCampaignModal onClose={() => setShowCreateModal(false)} />
      )}
    </div>
  );
}

function CreateCampaignModal({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState({
    name: "",
    objective: "LEAD_GENERATION",
    placement: "both",
    budget: "",
    headline: "",
    body: "",
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 1200));
    setSaving(false);
    onClose();
    alert("Campaign created! (Demo — no real Meta API call)");
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-bold text-gray-900 text-lg">New Campaign</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Campaign Name</label>
            <input
              className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Brickell Penthouse — Lead Gen"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Objective</label>
              <select
                className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={form.objective}
                onChange={(e) => setForm((f) => ({ ...f, objective: e.target.value }))}
              >
                <option value="LEAD_GENERATION">Lead Generation</option>
                <option value="BRAND_AWARENESS">Brand Awareness</option>
                <option value="TRAFFIC">Traffic</option>
                <option value="CONVERSIONS">Conversions</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Placement</label>
              <select
                className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={form.placement}
                onChange={(e) => setForm((f) => ({ ...f, placement: e.target.value }))}
              >
                <option value="both">Facebook + Instagram</option>
                <option value="facebook">Facebook Only</option>
                <option value="instagram">Instagram Only</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Budget (USD)</label>
            <input
              type="number"
              className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={form.budget}
              onChange={(e) => setForm((f) => ({ ...f, budget: e.target.value }))}
              placeholder="3000"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Ad Headline</label>
            <input
              className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={form.headline}
              onChange={(e) => setForm((f) => ({ ...f, headline: e.target.value }))}
              placeholder="Your attention-grabbing headline"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Ad Body</label>
            <textarea
              className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              rows={3}
              value={form.body}
              onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
              placeholder="Describe the property and the offer..."
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button loading={saving} onClick={handleSave}>
              Create Campaign
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
