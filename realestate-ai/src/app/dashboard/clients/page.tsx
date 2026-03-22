"use client";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { TopBar } from "@/components/layout/TopBar";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { StatCard } from "@/components/ui/StatCard";
import { mockAgencies, mockAds, mockLeads, mockProperties } from "@/lib/mock-data";
import { formatCurrency, formatDate, cn } from "@/lib/utils";
import type { Agency } from "@/lib/types";
import {
  Briefcase,
  Building2,
  Megaphone,
  Users,
  Globe,
  Phone,
  Mail,
  X,
  Plus,
  Crown,
  Star,
  Zap,
} from "lucide-react";

export default function ClientsPage() {
  const { user } = useAuth();
  const [selectedAgency, setSelectedAgency] = useState<Agency | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  if (user?.role !== "admin") {
    return (
      <div className="flex flex-col min-h-full">
        <TopBar title="Clients" />
        <div className="flex-1 flex items-center justify-center">
          <p className="text-gray-500">Access restricted to admins.</p>
        </div>
      </div>
    );
  }

  const totalLeads = mockAgencies.reduce((s, a) => s + a.totalLeads, 0);
  const totalAds = mockAgencies.reduce((s, a) => s + a.activeAds, 0);
  const totalProps = mockAgencies.reduce((s, a) => s + a.totalProperties, 0);

  const planIcon = (plan: string) => {
    if (plan === "enterprise") return <Crown className="w-3.5 h-3.5" />;
    if (plan === "pro") return <Star className="w-3.5 h-3.5" />;
    return <Zap className="w-3.5 h-3.5" />;
  };

  const planVariant = (plan: string) =>
    plan === "enterprise"
      ? "purple"
      : plan === "pro"
      ? "info"
      : ("default" as const);

  return (
    <div className="flex flex-col min-h-full">
      <TopBar
        title="Client Agencies"
        subtitle={`${mockAgencies.length} agencies on platform`}
      />

      <div className="flex-1 p-8 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Clients"
            value={mockAgencies.length}
            icon={<Briefcase className="w-5 h-5" />}
            color="indigo"
          />
          <StatCard
            title="Total Leads"
            value={totalLeads}
            sub="across all clients"
            icon={<Users className="w-5 h-5" />}
            color="green"
          />
          <StatCard
            title="Active Ads"
            value={totalAds}
            icon={<Megaphone className="w-5 h-5" />}
            color="blue"
          />
          <StatCard
            title="Properties"
            value={totalProps}
            icon={<Building2 className="w-5 h-5" />}
            color="orange"
          />
        </div>

        {/* Agency grid */}
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-gray-900">All Clients</h2>
          <Button size="sm" onClick={() => setShowCreate(true)}>
            <Plus className="w-3.5 h-3.5" /> Add Client
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {mockAgencies.map((agency) => {
            const agencyAds = mockAds.filter((a) => a.agencyId === agency.id);
            const agencyLeads = mockLeads.filter((l) => l.agencyId === agency.id);
            const agencyProps = mockProperties.filter(
              (p) => p.agencyId === agency.id
            );
            const totalSpent = agencyAds.reduce((s, a) => s + a.spent, 0);

            return (
              <div
                key={agency.id}
                onClick={() => setSelectedAgency(agency)}
                className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 cursor-pointer hover:shadow-md hover:border-indigo-200 transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-lg">
                    {agency.name[0]}
                  </div>
                  <Badge variant={planVariant(agency.plan)}>
                    <span className="flex items-center gap-1">
                      {planIcon(agency.plan)} {agency.plan}
                    </span>
                  </Badge>
                </div>

                <h3 className="font-bold text-gray-900">{agency.name}</h3>
                <p className="text-sm text-gray-500 mt-0.5">{agency.email}</p>

                <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-gray-50">
                  <div className="text-center">
                    <p className="text-lg font-bold text-gray-900">
                      {agencyLeads.length}
                    </p>
                    <p className="text-xs text-gray-400">Leads</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-bold text-gray-900">
                      {agencyAds.filter((a) => a.status === "active").length}
                    </p>
                    <p className="text-xs text-gray-400">Active Ads</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-bold text-gray-900">
                      {agencyProps.length}
                    </p>
                    <p className="text-xs text-gray-400">Properties</p>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-gray-50">
                  <p className="text-xs text-gray-400">
                    Ad Spend:{" "}
                    <span className="font-semibold text-gray-700">
                      {formatCurrency(totalSpent, true)}
                    </span>
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Agency Detail Modal */}
      {selectedAgency && (
        <AgencyModal
          agency={selectedAgency}
          onClose={() => setSelectedAgency(null)}
        />
      )}

      {/* Create Modal */}
      {showCreate && <CreateAgencyModal onClose={() => setShowCreate(false)} />}
    </div>
  );
}

function AgencyModal({
  agency,
  onClose,
}: {
  agency: Agency;
  onClose: () => void;
}) {
  const agencyAds = mockAds.filter((a) => a.agencyId === agency.id);
  const agencyLeads = mockLeads.filter((l) => l.agencyId === agency.id);
  const agencyProps = mockProperties.filter((p) => p.agencyId === agency.id);
  const totalSpent = agencyAds.reduce((s, a) => s + a.spent, 0);
  const totalBudget = agencyAds.reduce((s, a) => s + a.budget, 0);
  const closedLeads = agencyLeads.filter((l) => l.status === "closed").length;

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-bold text-gray-900 text-lg">{agency.name}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Plan */}
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-2xl">
              {agency.name[0]}
            </div>
            <div>
              <p className="font-bold text-gray-900">{agency.name}</p>
              <p className="text-sm text-gray-500">
                Client since {formatDate(agency.createdAt)}
              </p>
              <Badge
                variant={
                  agency.plan === "enterprise"
                    ? "purple"
                    : agency.plan === "pro"
                    ? "info"
                    : "default"
                }
                className="mt-1"
              >
                {agency.plan} plan
              </Badge>
            </div>
          </div>

          {/* Contact */}
          <div className="grid grid-cols-1 gap-2">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Mail className="w-4 h-4 text-gray-400" /> {agency.email}
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Phone className="w-4 h-4 text-gray-400" /> {agency.phone}
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Globe className="w-4 h-4 text-gray-400" /> {agency.website}
            </div>
          </div>

          {/* KPIs */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Properties", value: agencyProps.length },
              { label: "Total Leads", value: agencyLeads.length },
              { label: "Closed Leads", value: closedLeads },
              { label: "Active Ads", value: agencyAds.filter((a) => a.status === "active").length },
              { label: "Total Spend", value: formatCurrency(totalSpent, true) },
              { label: "Total Budget", value: formatCurrency(totalBudget, true) },
            ].map(({ label, value }) => (
              <div key={label} className="bg-gray-50 rounded-xl p-3">
                <p className="text-xs text-gray-500">{label}</p>
                <p className="font-bold text-gray-900 text-sm mt-0.5">{value}</p>
              </div>
            ))}
          </div>

          {/* Meta Account */}
          <div className="bg-blue-50 rounded-xl p-4">
            <p className="text-xs font-semibold text-blue-500 mb-1">
              META AD ACCOUNT
            </p>
            <p className="text-sm font-mono text-gray-700">
              {agency.metaAdAccountId}
            </p>
          </div>

          <div className="flex gap-3">
            <Button className="flex-1">Manage Campaigns</Button>
            <Button variant="outline">View Properties</Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CreateAgencyModal({ onClose }: { onClose: () => void }) {
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 1000));
    setSaving(false);
    onClose();
    alert("Agency created! (Demo mode)");
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-bold text-gray-900 text-lg">Add New Client</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {[
            { label: "Agency Name", placeholder: "Prestige Realty Group" },
            { label: "Email", placeholder: "contact@agency.com" },
            { label: "Phone", placeholder: "+1 305 555 0000" },
            { label: "Website", placeholder: "agency.com" },
            { label: "Meta Ad Account ID", placeholder: "act_123456789" },
          ].map(({ label, placeholder }) => (
            <div key={label}>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {label}
              </label>
              <input
                className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder={placeholder}
              />
            </div>
          ))}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Plan
            </label>
            <select className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option value="starter">Starter</option>
              <option value="pro">Pro</option>
              <option value="enterprise">Enterprise</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button loading={saving} onClick={handleSave}>
              Create Client
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
