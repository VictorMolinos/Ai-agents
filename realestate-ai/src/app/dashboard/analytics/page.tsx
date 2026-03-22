"use client";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { TopBar } from "@/components/layout/TopBar";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { StatCard } from "@/components/ui/StatCard";
import { mockMetrics, mockAds, mockLeads } from "@/lib/mock-data";
import { formatCurrency, formatNumber, formatShortDate } from "@/lib/utils";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  Eye,
  MousePointerClick,
} from "lucide-react";

const COLORS = ["#6366f1", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"];

export default function AnalyticsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const agencyId = user?.agencyId;

  const [period, setPeriod] = useState<"7d" | "14d" | "30d">("30d");

  const chartKey = isAdmin ? "agency-1" : agencyId ?? "agency-1";
  const allMetrics = mockMetrics[chartKey] ?? [];

  const days = period === "7d" ? 7 : period === "14d" ? 14 : 30;
  const chartData = allMetrics.slice(-days);

  const ads = isAdmin ? mockAds : mockAds.filter((a) => a.agencyId === agencyId);
  const leads = isAdmin ? mockLeads : mockLeads.filter((l) => l.agencyId === agencyId);

  // Aggregate metrics
  const totalImp = chartData.reduce((s, d) => s + d.impressions, 0);
  const totalClicks = chartData.reduce((s, d) => s + d.clicks, 0);
  const totalLeads = chartData.reduce((s, d) => s + d.leads, 0);
  const totalSpent = chartData.reduce((s, d) => s + d.spent, 0);
  const avgCTR = totalImp ? ((totalClicks / totalImp) * 100).toFixed(2) : "0";
  const avgCPL = totalLeads ? (totalSpent / totalLeads).toFixed(2) : "0";

  // Lead source distribution
  const sourceData = [
    { name: "Meta Ads", value: leads.filter((l) => l.source === "meta_ad").length },
    { name: "Organic", value: leads.filter((l) => l.source === "organic").length },
    { name: "Referral", value: leads.filter((l) => l.source === "referral").length },
    { name: "Website", value: leads.filter((l) => l.source === "website").length },
  ].filter((d) => d.value > 0);

  // Lead status funnel
  const funnelData = [
    { stage: "New", count: leads.filter((l) => l.status === "new").length },
    { stage: "Contacted", count: leads.filter((l) => l.status === "contacted").length },
    { stage: "Qualified", count: leads.filter((l) => l.status === "qualified").length },
    { stage: "Proposal", count: leads.filter((l) => l.status === "proposal").length },
    { stage: "Closed", count: leads.filter((l) => l.status === "closed").length },
  ];

  // Top campaigns by leads
  const topAds = [...ads]
    .sort((a, b) => b.leads - a.leads)
    .slice(0, 5)
    .map((a) => ({ name: a.name.split(" — ")[0].slice(0, 22), leads: a.leads, ctr: a.ctr, spent: a.spent }));

  return (
    <div className="flex flex-col min-h-full">
      <TopBar title="Analytics & Reports" subtitle="Deep dive into campaign performance" />

      <div className="flex-1 p-8 space-y-6">
        {/* Period selector */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500 font-medium">Period:</span>
          {(["7d", "14d", "30d"] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                period === p
                  ? "bg-indigo-600 text-white"
                  : "bg-white text-gray-600 border border-gray-200 hover:border-indigo-300"
              }`}
            >
              Last {p}
            </button>
          ))}
        </div>

        {/* KPI cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Impressions"
            value={formatNumber(totalImp)}
            icon={<Eye className="w-5 h-5" />}
            color="blue"
            trend={{ value: 12.4, label: "vs prior period" }}
          />
          <StatCard
            title="Clicks"
            value={formatNumber(totalClicks)}
            sub={`CTR: ${avgCTR}%`}
            icon={<MousePointerClick className="w-5 h-5" />}
            color="indigo"
            trend={{ value: 8.7, label: "vs prior period" }}
          />
          <StatCard
            title="Leads"
            value={formatNumber(totalLeads)}
            sub={`CPL: $${avgCPL}`}
            icon={<Users className="w-5 h-5" />}
            color="green"
            trend={{ value: 21.3, label: "vs prior period" }}
          />
          <StatCard
            title="Ad Spend"
            value={`$${formatNumber(Math.round(totalSpent))}`}
            icon={<DollarSign className="w-5 h-5" />}
            color="orange"
            trend={{ value: -3.2, label: "vs prior period" }}
          />
        </div>

        {/* Impressions + Clicks over time */}
        <Card>
          <CardHeader>
            <CardTitle>Impressions & Clicks Over Time</CardTitle>
          </CardHeader>
          <CardBody>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="impressGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="clicksGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="date"
                  tickFormatter={formatShortDate}
                  tick={{ fontSize: 11 }}
                />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  labelFormatter={(v) => formatShortDate(v)}
                  contentStyle={{ borderRadius: "8px", border: "1px solid #e5e7eb", fontSize: 12 }}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="impressions"
                  stroke="#6366f1"
                  fill="url(#impressGrad)"
                  strokeWidth={2}
                  name="Impressions"
                />
                <Area
                  type="monotone"
                  dataKey="clicks"
                  stroke="#10b981"
                  fill="url(#clicksGrad)"
                  strokeWidth={2}
                  name="Clicks"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Spend over time */}
          <Card>
            <CardHeader>
              <CardTitle>Daily Ad Spend ($)</CardTitle>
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
                    contentStyle={{ borderRadius: "8px", border: "1px solid #e5e7eb", fontSize: 12 }}
                  />
                  <Bar dataKey="spent" fill="#f59e0b" radius={[3, 3, 0, 0]} name="Spend ($)" />
                </BarChart>
              </ResponsiveContainer>
            </CardBody>
          </Card>

          {/* Leads by source */}
          <Card>
            <CardHeader>
              <CardTitle>Leads by Source</CardTitle>
            </CardHeader>
            <CardBody className="flex items-center justify-center">
              <div className="flex items-center gap-8">
                <PieChart width={180} height={180}>
                  <Pie
                    data={sourceData}
                    cx={90}
                    cy={90}
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {sourceData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ borderRadius: "8px", border: "1px solid #e5e7eb", fontSize: 12 }}
                  />
                </PieChart>
                <div className="space-y-2">
                  {sourceData.map((s, i) => (
                    <div key={s.name} className="flex items-center gap-2 text-sm">
                      <span
                        className="w-3 h-3 rounded-full flex-shrink-0"
                        style={{ background: COLORS[i] }}
                      />
                      <span className="text-gray-600">{s.name}</span>
                      <span className="font-bold text-gray-900 ml-auto pl-4">
                        {s.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </CardBody>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Lead funnel */}
          <Card>
            <CardHeader>
              <CardTitle>Sales Funnel</CardTitle>
            </CardHeader>
            <CardBody>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={funnelData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis dataKey="stage" type="category" tick={{ fontSize: 11 }} width={70} />
                  <Tooltip
                    contentStyle={{ borderRadius: "8px", border: "1px solid #e5e7eb", fontSize: 12 }}
                  />
                  <Bar dataKey="count" fill="#6366f1" radius={[0, 4, 4, 0]} name="Leads" />
                </BarChart>
              </ResponsiveContainer>
            </CardBody>
          </Card>

          {/* Top campaigns */}
          <Card>
            <CardHeader>
              <CardTitle>Top Campaigns by Leads</CardTitle>
            </CardHeader>
            <CardBody className="space-y-3">
              {topAds.map((ad, i) => (
                <div key={ad.name} className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center flex-shrink-0">
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {ad.name}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <div className="h-1.5 bg-indigo-100 rounded-full flex-1 overflow-hidden">
                        <div
                          className="h-full bg-indigo-500 rounded-full"
                          style={{
                            width: `${(ad.leads / (topAds[0]?.leads || 1)) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className="font-bold text-indigo-700 text-sm">
                      {ad.leads} leads
                    </span>
                    <p className="text-xs text-gray-400">CTR: {ad.ctr}%</p>
                  </div>
                </div>
              ))}
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
