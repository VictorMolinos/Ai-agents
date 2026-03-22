"use client";
import { useAuth } from "@/context/AuthContext";
import { TopBar } from "@/components/layout/TopBar";
import { StatCard } from "@/components/ui/StatCard";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import {
  mockAgencies,
  mockAds,
  mockLeads,
  mockMetrics,
  mockProperties,
} from "@/lib/mock-data";
import {
  formatCurrency,
  formatNumber,
  formatShortDate,
  statusColors,
} from "@/lib/utils";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import {
  Megaphone,
  Building2,
  Users,
  TrendingUp,
  DollarSign,
  Eye,
  ArrowUpRight,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default function DashboardPage() {
  const { user } = useAuth();

  const isAdmin = user?.role === "admin";
  const agencyId = user?.agencyId;

  // Filter data to current agency (or all for admin)
  const agencies = isAdmin
    ? mockAgencies
    : mockAgencies.filter((a) => a.id === agencyId);
  const ads = isAdmin
    ? mockAds
    : mockAds.filter((a) => a.agencyId === agencyId);
  const leads = isAdmin
    ? mockLeads
    : mockLeads.filter((l) => l.agencyId === agencyId);
  const properties = isAdmin
    ? mockProperties
    : mockProperties.filter((p) => p.agencyId === agencyId);

  // Aggregate stats
  const totalImpressions = ads.reduce((s, a) => s + a.impressions, 0);
  const totalClicks = ads.reduce((s, a) => s + a.clicks, 0);
  const totalSpent = ads.reduce((s, a) => s + a.spent, 0);
  const totalLeads = ads.reduce((s, a) => s + a.leads, 0);
  const activeAds = ads.filter((a) => a.status === "active").length;
  const availableProperties = properties.filter(
    (p) => p.status === "available"
  ).length;

  // Chart data — last 14 days from first agency (or admin-aggregated)
  const chartKey = isAdmin ? "agency-1" : agencyId ?? "agency-1";
  const chartData = mockMetrics[chartKey]?.slice(-14) ?? [];

  const recentLeads = leads
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  const recentAds = ads
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 4);

  return (
    <div className="flex flex-col min-h-full">
      <TopBar
        title={isAdmin ? "Platform Overview" : "Dashboard"}
        subtitle={
          isAdmin
            ? `Managing ${agencies.length} client agencies`
            : agencies[0]?.name
        }
      />

      <div className="flex-1 p-8 space-y-8">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Impressions"
            value={formatNumber(totalImpressions)}
            sub="across all campaigns"
            icon={<Eye className="w-5 h-5" />}
            color="blue"
            trend={{ value: 12.4, label: "vs last month" }}
          />
          <StatCard
            title="Ad Spend"
            value={formatCurrency(totalSpent, true)}
            sub="total invested"
            icon={<DollarSign className="w-5 h-5" />}
            color="orange"
            trend={{ value: 8.1, label: "vs last month" }}
          />
          <StatCard
            title="Total Leads"
            value={formatNumber(totalLeads)}
            sub={`${activeAds} active campaigns`}
            icon={<Users className="w-5 h-5" />}
            color="green"
            trend={{ value: 21.3, label: "vs last month" }}
          />
          <StatCard
            title="Properties Listed"
            value={availableProperties}
            sub={`${properties.length} total`}
            icon={<Building2 className="w-5 h-5" />}
            color="purple"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Line Chart — Impressions & Leads */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Performance — Last 14 Days</CardTitle>
              </CardHeader>
              <CardBody>
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis
                      dataKey="date"
                      tickFormatter={formatShortDate}
                      tick={{ fontSize: 11 }}
                    />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip
                      labelFormatter={(v) => formatShortDate(v)}
                      contentStyle={{
                        borderRadius: "8px",
                        border: "1px solid #e5e7eb",
                        fontSize: 12,
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="impressions"
                      stroke="#6366f1"
                      strokeWidth={2}
                      dot={false}
                      name="Impressions"
                    />
                    <Line
                      type="monotone"
                      dataKey="clicks"
                      stroke="#10b981"
                      strokeWidth={2}
                      dot={false}
                      name="Clicks"
                    />
                  </LineChart>
                </ResponsiveContainer>
                <div className="flex gap-4 mt-2">
                  <span className="flex items-center gap-1.5 text-xs text-gray-500">
                    <span className="w-3 h-0.5 bg-indigo-500 inline-block" /> Impressions
                  </span>
                  <span className="flex items-center gap-1.5 text-xs text-gray-500">
                    <span className="w-3 h-0.5 bg-emerald-500 inline-block" /> Clicks
                  </span>
                </div>
              </CardBody>
            </Card>
          </div>

          {/* Bar chart — Daily Leads */}
          <Card>
            <CardHeader>
              <CardTitle>Daily Leads (14d)</CardTitle>
            </CardHeader>
            <CardBody>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={formatShortDate}
                    tick={{ fontSize: 10 }}
                  />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip
                    labelFormatter={(v) => formatShortDate(v)}
                    contentStyle={{
                      borderRadius: "8px",
                      border: "1px solid #e5e7eb",
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="leads" fill="#6366f1" radius={[3, 3, 0, 0]} name="Leads" />
                </BarChart>
              </ResponsiveContainer>
            </CardBody>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Leads */}
          <Card>
            <CardHeader className="flex items-center justify-between">
              <CardTitle>Recent Leads</CardTitle>
              <Link
                href="/dashboard/leads"
                className="text-xs text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
              >
                View all <ArrowUpRight className="w-3 h-3" />
              </Link>
            </CardHeader>
            <CardBody className="p-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-xs text-gray-500 font-medium">
                    <th className="px-6 py-3 text-left">Contact</th>
                    <th className="px-6 py-3 text-left">Status</th>
                    <th className="px-6 py-3 text-left">Budget</th>
                    <th className="px-6 py-3 text-left">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentLeads.map((lead) => (
                    <tr
                      key={lead.id}
                      className="border-b border-gray-50 hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-6 py-3">
                        <p className="font-medium text-gray-900">{lead.name}</p>
                        <p className="text-xs text-gray-400">{lead.email}</p>
                      </td>
                      <td className="px-6 py-3">
                        <span
                          className={cn(
                            "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium",
                            statusColors[lead.status]
                          )}
                        >
                          {lead.status}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-gray-600">
                        {lead.budget
                          ? formatCurrency(lead.budget, true)
                          : "—"}
                      </td>
                      <td className="px-6 py-3 text-gray-400 text-xs">
                        {formatShortDate(lead.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardBody>
          </Card>

          {/* Active Ad Campaigns */}
          <Card>
            <CardHeader className="flex items-center justify-between">
              <CardTitle>Active Campaigns</CardTitle>
              <Link
                href="/dashboard/ads"
                className="text-xs text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
              >
                View all <ArrowUpRight className="w-3 h-3" />
              </Link>
            </CardHeader>
            <CardBody className="space-y-3 px-6 py-4">
              {recentAds.map((ad) => {
                const pct = Math.min((ad.spent / ad.budget) * 100, 100);
                return (
                  <div
                    key={ad.id}
                    className="flex items-center gap-4 p-3 rounded-xl border border-gray-100 hover:border-indigo-200 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={ad.imageUrl}
                        alt={ad.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {ad.name}
                        </p>
                        <span
                          className={cn(
                            "flex-shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium",
                            statusColors[ad.status]
                          )}
                        >
                          {ad.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                        <span>
                          <strong className="text-gray-600">{ad.leads}</strong> leads
                        </span>
                        <span>CTR: {ad.ctr}%</span>
                        <span>
                          {formatCurrency(ad.spent, true)} /{" "}
                          {formatCurrency(ad.budget, true)}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-indigo-500 rounded-full transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </CardBody>
          </Card>
        </div>

        {/* Admin: Agency Overview */}
        {isAdmin && (
          <Card>
            <CardHeader>
              <CardTitle>Client Agencies</CardTitle>
            </CardHeader>
            <CardBody className="p-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-xs text-gray-500 font-medium">
                    <th className="px-6 py-3 text-left">Agency</th>
                    <th className="px-6 py-3 text-left">Plan</th>
                    <th className="px-6 py-3 text-right">Properties</th>
                    <th className="px-6 py-3 text-right">Active Ads</th>
                    <th className="px-6 py-3 text-right">Total Leads</th>
                  </tr>
                </thead>
                <tbody>
                  {agencies.map((agency) => (
                    <tr
                      key={agency.id}
                      className="border-b border-gray-50 hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <p className="font-medium text-gray-900">{agency.name}</p>
                        <p className="text-xs text-gray-400">{agency.email}</p>
                      </td>
                      <td className="px-6 py-4">
                        <Badge
                          variant={
                            agency.plan === "enterprise"
                              ? "purple"
                              : agency.plan === "pro"
                              ? "info"
                              : "default"
                          }
                        >
                          {agency.plan}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-right text-gray-700">
                        {agency.totalProperties}
                      </td>
                      <td className="px-6 py-4 text-right text-gray-700">
                        {agency.activeAds}
                      </td>
                      <td className="px-6 py-4 text-right font-semibold text-gray-900">
                        {agency.totalLeads}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardBody>
          </Card>
        )}
      </div>
    </div>
  );
}
