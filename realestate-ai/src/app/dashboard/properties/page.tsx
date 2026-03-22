"use client";
import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { TopBar } from "@/components/layout/TopBar";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StatCard } from "@/components/ui/StatCard";
import { mockProperties, mockAgencies } from "@/lib/mock-data";
import { searchPropertiesAI } from "@/lib/mock-ai";
import {
  formatCurrency,
  formatDate,
  statusColors,
  cn,
} from "@/lib/utils";
import type { Property } from "@/lib/types";
import {
  Building2,
  Search,
  Sparkles,
  Home,
  DollarSign,
  Eye,
  Star,
  BedDouble,
  Bath,
  Maximize2,
  MapPin,
  X,
  Filter,
  SlidersHorizontal,
} from "lucide-react";

const propertyTypeIcons: Record<string, string> = {
  house: "🏡",
  apartment: "🏢",
  penthouse: "🏙️",
  villa: "🏖️",
  land: "🌿",
};

export default function PropertiesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const agencyId = user?.agencyId;

  const initialProps = isAdmin
    ? mockProperties
    : mockProperties.filter((p) => p.agencyId === agencyId);

  const [properties, setProperties] = useState<Property[]>(initialProps);
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [selectedProp, setSelectedProp] = useState<Property | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  // Filters
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [propType, setPropType] = useState("all");
  const [exclusiveOnly, setExclusiveOnly] = useState(false);
  const [luxuryOnly, setLuxuryOnly] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const totalValue = properties.reduce((s, p) => s + p.price, 0);
  const availableCount = properties.filter((p) => p.status === "available").length;
  const exclusiveCount = properties.filter((p) => p.exclusive).length;

  const handleSearch = async () => {
    setSearching(true);
    setHasSearched(true);
    const results = await searchPropertiesAI({
      query,
      minPrice: minPrice ? parseInt(minPrice) : undefined,
      maxPrice: maxPrice ? parseInt(maxPrice) : undefined,
      type: propType !== "all" ? propType : undefined,
      exclusive: exclusiveOnly || undefined,
      luxury: luxuryOnly || undefined,
    });
    // Filter to agency if not admin
    const filtered = isAdmin
      ? results
      : results.filter((p) => p.agencyId === agencyId);
    setProperties(filtered);
    setSearching(false);
  };

  const handleReset = () => {
    setQuery("");
    setMinPrice("");
    setMaxPrice("");
    setPropType("all");
    setExclusiveOnly(false);
    setLuxuryOnly(false);
    setProperties(initialProps);
    setHasSearched(false);
  };

  const getAgencyName = (id: string) =>
    mockAgencies.find((a) => a.id === id)?.name ?? id;

  return (
    <div className="flex flex-col min-h-full">
      <TopBar
        title="Property Search"
        subtitle="AI-powered search for exclusive homes"
      />

      <div className="flex-1 p-8 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Properties"
            value={initialProps.length}
            icon={<Building2 className="w-5 h-5" />}
            color="indigo"
          />
          <StatCard
            title="Available"
            value={availableCount}
            sub="ready to sell"
            icon={<Home className="w-5 h-5" />}
            color="green"
          />
          <StatCard
            title="Portfolio Value"
            value={formatCurrency(totalValue, true)}
            icon={<DollarSign className="w-5 h-5" />}
            color="orange"
          />
          <StatCard
            title="Exclusive Listings"
            value={exclusiveCount}
            sub="exclusive to us"
            icon={<Star className="w-5 h-5" />}
            color="purple"
          />
        </div>

        {/* Search Bar */}
        <Card>
          <CardBody className="space-y-4">
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className="w-4 h-4 text-indigo-500" />
              <span className="text-sm font-semibold text-gray-700">AI Property Search</span>
              <span className="text-xs text-gray-400 ml-1">
                Search in natural language or use filters
              </span>
            </div>
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  placeholder='Try: "waterfront penthouse with pool" or "Star Island" or "3 bed luxury"'
                  className="w-full pl-9 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <Button onClick={handleSearch} loading={searching}>
                <Search className="w-4 h-4" /> Search
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowFilters((v) => !v)}
              >
                <SlidersHorizontal className="w-4 h-4" />{" "}
                {showFilters ? "Hide" : "Filters"}
              </Button>
              {hasSearched && (
                <Button variant="ghost" onClick={handleReset}>
                  <X className="w-4 h-4" /> Reset
                </Button>
              )}
            </div>

            {showFilters && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2 border-t border-gray-100">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Min Price
                  </label>
                  <input
                    type="number"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    placeholder="1,000,000"
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Max Price
                  </label>
                  <input
                    type="number"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    placeholder="10,000,000"
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Type
                  </label>
                  <select
                    value={propType}
                    onChange={(e) => setPropType(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="all">All Types</option>
                    <option value="penthouse">Penthouse</option>
                    <option value="villa">Villa</option>
                    <option value="apartment">Apartment</option>
                    <option value="house">House</option>
                    <option value="land">Land</option>
                  </select>
                </div>
                <div className="flex flex-col justify-end gap-2">
                  <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={exclusiveOnly}
                      onChange={(e) => setExclusiveOnly(e.target.checked)}
                      className="rounded text-indigo-600"
                    />
                    Exclusive only
                  </label>
                  <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={luxuryOnly}
                      onChange={(e) => setLuxuryOnly(e.target.checked)}
                      className="rounded text-indigo-600"
                    />
                    Luxury only
                  </label>
                </div>
              </div>
            )}
          </CardBody>
        </Card>

        {/* Results */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-gray-900">
              {hasSearched
                ? `${properties.length} result${properties.length !== 1 ? "s" : ""} found`
                : `All Properties (${properties.length})`}
            </h2>
          </div>

          {searching && (
            <div className="flex items-center justify-center py-16">
              <div className="text-center">
                <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="text-sm text-gray-500">AI is searching properties...</p>
              </div>
            </div>
          )}

          {!searching && properties.length === 0 && (
            <div className="text-center py-16">
              <Building2 className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">No properties found</p>
              <p className="text-sm text-gray-400 mt-1">
                Try adjusting your search or filters
              </p>
              <Button variant="outline" className="mt-4" onClick={handleReset}>
                Clear Search
              </Button>
            </div>
          )}

          {!searching && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {properties.map((prop) => (
                <PropertyCard
                  key={prop.id}
                  property={prop}
                  agencyName={isAdmin ? getAgencyName(prop.agencyId) : undefined}
                  onClick={() => setSelectedProp(prop)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Property Detail Modal */}
      {selectedProp && (
        <PropertyModal
          property={selectedProp}
          agencyName={isAdmin ? getAgencyName(selectedProp.agencyId) : undefined}
          onClose={() => setSelectedProp(null)}
        />
      )}
    </div>
  );
}

function PropertyCard({
  property: p,
  agencyName,
  onClick,
}: {
  property: Property;
  agencyName?: string;
  onClick: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden cursor-pointer hover:shadow-md hover:border-indigo-200 transition-all group"
    >
      {/* Image */}
      <div className="relative h-44 bg-gray-100 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={p.images[0]}
          alt={p.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 left-3 flex gap-1.5">
          {p.exclusive && (
            <span className="px-2 py-0.5 rounded-full bg-indigo-600 text-white text-xs font-bold">
              EXCLUSIVE
            </span>
          )}
          {p.luxury && (
            <span className="px-2 py-0.5 rounded-full bg-amber-500 text-white text-xs font-bold">
              LUXURY
            </span>
          )}
        </div>
        <div className="absolute top-3 right-3">
          <span
            className={cn(
              "px-2 py-0.5 rounded-full text-xs font-medium",
              statusColors[p.status]
            )}
          >
            {p.status}
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="text-lg mr-1">{propertyTypeIcons[p.type]}</span>
            <h3 className="inline text-sm font-bold text-gray-900">{p.title}</h3>
          </div>
        </div>

        <div className="flex items-center gap-1 mt-1.5 text-xs text-gray-400">
          <MapPin className="w-3 h-3" />
          {p.location.neighborhood}, {p.location.city}
        </div>

        <p className="text-xl font-bold text-gray-900 mt-2">
          {formatCurrency(p.price)}
        </p>

        <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <BedDouble className="w-3.5 h-3.5" /> {p.bedrooms}
          </span>
          <span className="flex items-center gap-1">
            <Bath className="w-3.5 h-3.5" /> {p.bathrooms}
          </span>
          <span className="flex items-center gap-1">
            <Maximize2 className="w-3.5 h-3.5" /> {p.area}m²
          </span>
          <span className="flex items-center gap-1 ml-auto">
            <Eye className="w-3.5 h-3.5" /> {p.views}
          </span>
        </div>

        {agencyName && (
          <p className="text-xs text-gray-400 mt-2 border-t border-gray-50 pt-2">
            {agencyName}
          </p>
        )}
      </div>
    </div>
  );
}

function PropertyModal({
  property: p,
  agencyName,
  onClose,
}: {
  property: Property;
  agencyName?: string;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="relative">
          <div className="h-56 bg-gray-100 overflow-hidden rounded-t-2xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={p.images[0]}
              alt={p.title}
              className="w-full h-full object-cover"
            />
          </div>
          <button
            onClick={onClose}
            className="absolute top-3 right-3 p-1.5 rounded-full bg-white/90 hover:bg-white shadow"
          >
            <X className="w-4 h-4 text-gray-700" />
          </button>
          <div className="absolute top-3 left-3 flex gap-1.5">
            {p.exclusive && (
              <span className="px-2 py-0.5 rounded-full bg-indigo-600 text-white text-xs font-bold">
                EXCLUSIVE
              </span>
            )}
            {p.luxury && (
              <span className="px-2 py-0.5 rounded-full bg-amber-500 text-white text-xs font-bold">
                LUXURY
              </span>
            )}
          </div>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-gray-900">{p.title}</h2>
              <div className="flex items-center gap-1.5 text-sm text-gray-500 mt-1">
                <MapPin className="w-3.5 h-3.5" />
                {p.location.neighborhood}, {p.location.city},{" "}
                {p.location.state}
              </div>
            </div>
            <div className="text-right flex-shrink-0">
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(p.price)}
              </p>
              <span
                className={cn(
                  "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium",
                  statusColors[p.status]
                )}
              >
                {p.status}
              </span>
            </div>
          </div>

          {/* Key specs */}
          <div className="grid grid-cols-4 gap-3">
            {[
              { icon: <BedDouble className="w-4 h-4" />, label: "Bedrooms", value: p.bedrooms },
              { icon: <Bath className="w-4 h-4" />, label: "Bathrooms", value: p.bathrooms },
              { icon: <Maximize2 className="w-4 h-4" />, label: "Area", value: `${p.area}m²` },
              { icon: <Eye className="w-4 h-4" />, label: "Views", value: p.views },
            ].map(({ icon, label, value }) => (
              <div key={label} className="bg-gray-50 rounded-xl p-3 text-center">
                <div className="flex justify-center text-indigo-500 mb-1">{icon}</div>
                <p className="text-xs text-gray-500">{label}</p>
                <p className="font-bold text-gray-900 text-sm">{value}</p>
              </div>
            ))}
          </div>

          <p className="text-sm text-gray-600 leading-relaxed">{p.description}</p>

          {/* Features */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase mb-2">
              Features
            </p>
            <div className="flex flex-wrap gap-2">
              {p.features.map((f) => (
                <span
                  key={f}
                  className="px-2.5 py-1 bg-indigo-50 text-indigo-700 text-xs rounded-full font-medium"
                >
                  {f}
                </span>
              ))}
            </div>
          </div>

          {agencyName && (
            <p className="text-xs text-gray-400 border-t border-gray-100 pt-3">
              Listed by: {agencyName} &bull; {formatDate(p.listedAt)}
            </p>
          )}

          <div className="flex gap-3 pt-2">
            <Button className="flex-1">Create Meta Ad for this Property</Button>
            <Button variant="outline">Generate AI Copy</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
