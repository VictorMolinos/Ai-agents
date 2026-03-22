"use client";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { TopBar } from "@/components/layout/TopBar";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { mockProperties } from "@/lib/mock-data";
import { generateAdCopy } from "@/lib/mock-ai";
import { formatCurrency, cn } from "@/lib/utils";
import type { CopyRequest, GeneratedCopy } from "@/lib/types";
import {
  Sparkles,
  Copy,
  RefreshCw,
  Facebook,
  Instagram,
  CheckCircle,
  Building2,
} from "lucide-react";

export default function CopywriterPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const agencyId = user?.agencyId;

  const myProperties = isAdmin
    ? mockProperties
    : mockProperties.filter((p) => p.agencyId === agencyId);

  const [form, setForm] = useState<CopyRequest>({
    tone: "luxury",
    platform: "instagram",
    language: "en",
  });
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>("");
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState<GeneratedCopy | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const selectedProperty = myProperties.find((p) => p.id === selectedPropertyId);

  const handleGenerate = async () => {
    setGenerating(true);
    setResult(null);

    const req: CopyRequest = {
      ...form,
      propertyId: selectedPropertyId || undefined,
      propertyTitle: selectedProperty?.title,
      propertyPrice: selectedProperty?.price,
      propertyType: selectedProperty?.type,
      features: selectedProperty?.features,
      location: selectedProperty
        ? `${selectedProperty.location.neighborhood}, ${selectedProperty.location.city}`
        : undefined,
    };

    const copy = await generateAdCopy(req);
    setResult(copy);
    setGenerating(false);
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="flex flex-col min-h-full">
      <TopBar
        title="AI Copywriter"
        subtitle="Generate high-converting Meta ad copy for your properties"
      />

      <div className="flex-1 p-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl">
          {/* Left: Config */}
          <div className="space-y-6">
            {/* Property selector */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-indigo-500" />
                  Select Property (Optional)
                </CardTitle>
              </CardHeader>
              <CardBody className="space-y-3">
                <select
                  value={selectedPropertyId}
                  onChange={(e) => setSelectedPropertyId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">— Write for a specific property —</option>
                  {myProperties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({formatCurrency(p.price, true)})
                    </option>
                  ))}
                </select>

                {selectedProperty && (
                  <div className="flex gap-3 bg-indigo-50 rounded-xl p-3">
                    <div className="w-14 h-14 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={selectedProperty.images[0]}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-900 leading-tight">
                        {selectedProperty.title}
                      </p>
                      <p className="text-xs text-indigo-700 font-semibold mt-0.5">
                        {formatCurrency(selectedProperty.price)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {selectedProperty.location.neighborhood},{" "}
                        {selectedProperty.location.city}
                      </p>
                    </div>
                  </div>
                )}
              </CardBody>
            </Card>

            {/* Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-500" />
                  Copy Settings
                </CardTitle>
              </CardHeader>
              <CardBody className="space-y-5">
                {/* Tone */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tone & Style
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { value: "luxury", label: "Luxury", desc: "High-end & exclusive" },
                        { value: "modern", label: "Modern", desc: "Contemporary & bold" },
                        { value: "family", label: "Family", desc: "Warm & approachable" },
                        { value: "investment", label: "Investment", desc: "ROI & data-driven" },
                      ] as const
                    ).map(({ value, label, desc }) => (
                      <button
                        key={value}
                        onClick={() => setForm((f) => ({ ...f, tone: value }))}
                        className={cn(
                          "p-3 rounded-xl border text-left transition-all",
                          form.tone === value
                            ? "border-indigo-500 bg-indigo-50 ring-1 ring-indigo-400"
                            : "border-gray-200 hover:border-indigo-200"
                        )}
                      >
                        <p className="font-semibold text-gray-900 text-sm">{label}</p>
                        <p className="text-xs text-gray-500">{desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Platform */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Platform
                  </label>
                  <div className="flex gap-3">
                    {(
                      [
                        { value: "instagram", label: "Instagram", icon: Instagram },
                        { value: "facebook", label: "Facebook", icon: Facebook },
                      ] as const
                    ).map(({ value, label, icon: Icon }) => (
                      <button
                        key={value}
                        onClick={() => setForm((f) => ({ ...f, platform: value }))}
                        className={cn(
                          "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border text-sm font-medium transition-all",
                          form.platform === value
                            ? "border-indigo-500 bg-indigo-50 text-indigo-700 ring-1 ring-indigo-400"
                            : "border-gray-200 text-gray-600 hover:border-indigo-200"
                        )}
                      >
                        <Icon className="w-4 h-4" />
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Language */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Language
                  </label>
                  <div className="flex gap-3">
                    {(
                      [
                        { value: "en", label: "🇺🇸 English" },
                        { value: "es", label: "🇪🇸 Spanish" },
                        { value: "pt", label: "🇧🇷 Portuguese" },
                      ] as const
                    ).map(({ value, label }) => (
                      <button
                        key={value}
                        onClick={() => setForm((f) => ({ ...f, language: value }))}
                        className={cn(
                          "flex-1 py-2 rounded-xl border text-sm font-medium transition-all",
                          form.language === value
                            ? "border-indigo-500 bg-indigo-50 text-indigo-700 ring-1 ring-indigo-400"
                            : "border-gray-200 text-gray-600 hover:border-indigo-200"
                        )}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <Button
                  className="w-full"
                  size="lg"
                  onClick={handleGenerate}
                  loading={generating}
                >
                  <Sparkles className="w-4 h-4" />
                  {generating ? "Generating with AI..." : "Generate Ad Copy"}
                </Button>
              </CardBody>
            </Card>
          </div>

          {/* Right: Result */}
          <div>
            {!result && !generating && (
              <div className="h-full flex flex-col items-center justify-center text-center py-20">
                <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center mb-4">
                  <Sparkles className="w-8 h-8 text-indigo-400" />
                </div>
                <h3 className="text-lg font-bold text-gray-900">AI Ready</h3>
                <p className="text-sm text-gray-500 mt-2 max-w-xs">
                  Configure your settings on the left and click &ldquo;Generate Ad
                  Copy&rdquo; to create high-converting Meta ad content.
                </p>
                <div className="mt-6 grid grid-cols-2 gap-3 text-left">
                  {[
                    "Headline optimized for CTR",
                    "Platform-specific copy",
                    "Multi-language support",
                    "Hashtag suggestions",
                  ].map((feat) => (
                    <div
                      key={feat}
                      className="flex items-center gap-2 bg-gray-50 rounded-xl px-3 py-2"
                    >
                      <CheckCircle className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />
                      <span className="text-xs text-gray-600">{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {generating && (
              <div className="h-full flex flex-col items-center justify-center py-20">
                <div className="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center mb-4">
                  <Sparkles className="w-6 h-6 text-indigo-500 animate-pulse" />
                </div>
                <p className="text-base font-semibold text-gray-900">
                  AI is writing your copy...
                </p>
                <p className="text-sm text-gray-400 mt-1">
                  Analyzing property data & tone
                </p>
                <div className="w-48 h-1 bg-gray-100 rounded-full mt-6 overflow-hidden">
                  <div className="h-full bg-indigo-500 rounded-full animate-pulse w-2/3" />
                </div>
              </div>
            )}

            {result && !generating && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-gray-900 text-base">
                    Generated Copy
                  </h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleGenerate}
                    loading={generating}
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Regenerate
                  </Button>
                </div>

                {/* Headline */}
                <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-gray-500 uppercase">
                      Headline
                    </span>
                    <button
                      onClick={() => handleCopy(result.headline, "headline")}
                      className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors"
                      title="Copy"
                    >
                      {copied === "headline" ? (
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  <p className="text-lg font-bold text-gray-900">{result.headline}</p>
                </div>

                {/* Body */}
                <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-gray-500 uppercase">
                      Body Text
                    </span>
                    <button
                      onClick={() => handleCopy(result.body, "body")}
                      className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors"
                    >
                      {copied === "body" ? (
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed">{result.body}</p>
                </div>

                {/* CTA */}
                <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-gray-500 uppercase">
                      Call to Action
                    </span>
                    <button
                      onClick={() => handleCopy(result.cta, "cta")}
                      className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors"
                    >
                      {copied === "cta" ? (
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  <span className="inline-flex items-center px-4 py-1.5 bg-indigo-600 text-white text-sm font-semibold rounded-lg">
                    {result.cta}
                  </span>
                </div>

                {/* Hashtags */}
                <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-gray-500 uppercase">
                      Hashtags
                    </span>
                    <button
                      onClick={() => handleCopy(result.hashtags.join(" "), "hashtags")}
                      className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors"
                    >
                      {copied === "hashtags" ? (
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {result.hashtags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 bg-gray-50 text-indigo-600 text-sm rounded-lg border border-gray-100 font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Copy All */}
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() =>
                    handleCopy(
                      `${result.headline}\n\n${result.body}\n\n${result.cta}\n\n${result.hashtags.join(" ")}`,
                      "all"
                    )
                  }
                >
                  {copied === "all" ? (
                    <>
                      <CheckCircle className="w-4 h-4 text-green-500" /> Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" /> Copy Full Ad
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
