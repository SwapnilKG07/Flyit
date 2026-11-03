import React, { useCallback, useEffect, useState } from 'react';
import {
    Plus,
    Edit2,
    Trash2,
    RefreshCw,
    ChevronLeft,
    ChevronRight,
    Plane,
    Building2,
    Globe,
    Compass,
    Search,
    RotateCcw
} from 'lucide-react';
import { Button, TextField, Input, Label } from '@heroui/react';
import toast from 'react-hot-toast';
import {
    getCities,
    searchCities,
    deleteCity,
    getAirports,
    getAirportsByCity,
    deleteAirport,
    type CityResponse,
} from '../../api/locationApi';
import type { AirportResponse } from '../../types';
import CityDrawer from '../../features/locations/components/CityDrawer';
import AirportDrawer from '../../features/locations/components/AirportDrawer';

const LocationsManagement: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'cities' | 'airports'>('cities');

    // ── Cities State ──────────────────────────────────────────────────────────
    const [cities, setCities] = useState<CityResponse[]>([]);
    const [citiesLoading, setCitiesLoading] = useState(false);
    const [cityPage, setCityPage] = useState(0);
    const [cityTotalPages, setCityTotalPages] = useState(0);
    const [citySearchKeyword, setCitySearchKeyword] = useState('');
    const [selectedCityForEdit, setSelectedCityForEdit] = useState<CityResponse | null>(null);
    const [isCityDrawerOpen, setIsCityDrawerOpen] = useState(false);

    // ── Airports State ────────────────────────────────────────────────────────
    const [airports, setAirports] = useState<AirportResponse[]>([]);
    const [airportsLoading, setAirportsLoading] = useState(false);
    const [airportSearchTerm, setAirportSearchTerm] = useState('');
    const [selectedAirportForEdit, setSelectedAirportForEdit] = useState<AirportResponse | null>(null);
    const [isAirportDrawerOpen, setIsAirportDrawerOpen] = useState(false);
    const [airportCityFilter, setAirportCityFilter] = useState<number | 'ALL'>('ALL');

    // ── Load Cities ───────────────────────────────────────────────────────────
    const fetchCities = useCallback(async () => {
        setCitiesLoading(true);
        try {
            if (citySearchKeyword.trim()) {
                const res = await searchCities(citySearchKeyword.trim(), cityPage, 12);
                setCities(res.content || []);
                setCityTotalPages(res.totalPages || 1);
            } else {
                const res = await getCities(cityPage, 12);
                setCities(res.content || []);
                setCityTotalPages(res.totalPages || 1);
            }
        } catch {
            toast.error('Failed to load cities');
        } finally {
            setCitiesLoading(false);
        }
    }, [cityPage, citySearchKeyword]);

    useEffect(() => {
        fetchCities();
    }, [fetchCities]);

    // ── Load Airports ─────────────────────────────────────────────────────────
    const fetchAirports = useCallback(async () => {
        setAirportsLoading(true);
        try {
            if (airportCityFilter !== 'ALL') {
                const res = await getAirportsByCity(airportCityFilter);
                setAirports(res || []);
            } else {
                const res = await getAirports();
                setAirports(res || []);
            }
        } catch {
            toast.error('Failed to load airports');
        } finally {
            setAirportsLoading(false);
        }
    }, [airportCityFilter]);

    useEffect(() => {
        fetchAirports();
    }, [fetchAirports]);

    // ── Deletion Handlers ─────────────────────────────────────────────────────
    const handleDeleteCity = async (city: CityResponse) => {
        if (!window.confirm(`Are you sure you want to delete ${city.name}? Any linked airports may be affected.`)) {
            return;
        }
        try {
            await deleteCity(city.id);
            toast.success(`City "${city.name}" deleted successfully.`);
            fetchCities();
        } catch {
            toast.error('Failed to delete city. Please ensure no active flight operations depend on it.');
        }
    };

    const handleDeleteAirport = async (airport: AirportResponse) => {
        if (!window.confirm(`Are you sure you want to delete "${airport.name}" (${airport.iataCode})?`)) {
            return;
        }
        try {
            await deleteAirport(airport.id);
            toast.success(`Airport "${airport.name}" deleted successfully.`);
            fetchAirports();
        } catch {
            toast.error('Failed to delete airport. Please check active routes or assignments.');
        }
    };

    // Filter airports client-side based on search term
    const filteredAirports = airports.filter((a) => {
        if (!airportSearchTerm.trim()) return true;
        const query = airportSearchTerm.toLowerCase();
        return (
            a.name.toLowerCase().includes(query) ||
            a.iataCode.toLowerCase().includes(query) ||
            a.city?.name?.toLowerCase().includes(query) ||
            a.city?.countryName?.toLowerCase().includes(query)
        );
    });

    return (
        <div className="max-w-7xl mx-auto space-y-6 pb-12">
            {/* Header: Title, Description & Action Buttons */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Locations &amp; Routing</h1>
                    <p className="text-sm text-outline mt-0.5">
                        Manage global cities, international hubs, and airport networks
                    </p>
                </div>

                <div className="flex items-center gap-2.5 self-start sm:self-auto">
                    <button
                        type="button"
                        onClick={() => {
                            if (activeTab === 'cities') fetchCities();
                            else fetchAirports();
                            toast.success('Locations refreshed');
                        }}
                        disabled={citiesLoading || airportsLoading}
                        title="Refresh locations"
                        className="p-2.5 rounded-xl bg-surface border border-outline-variant/30 text-outline hover:text-foreground hover:bg-surface-variant transition-colors cursor-pointer disabled:opacity-50"
                    >
                        <RotateCcw
                            className={`w-4 h-4 ${(citiesLoading || airportsLoading) ? 'animate-spin text-primary' : ''}`}
                        />
                    </button>

                    <Button
                        size="sm"
                        variant="primary"
                        className="h-10 px-4 text-xs sm:text-sm font-bold rounded-xl bg-primary text-on-primary hover:bg-primary/90 cursor-pointer flex items-center gap-2 shadow-xs transition-all active:scale-98"
                        onPress={() => {
                            if (activeTab === 'cities') {
                                setSelectedCityForEdit(null);
                                setIsCityDrawerOpen(true);
                            } else {
                                setSelectedAirportForEdit(null);
                                setIsAirportDrawerOpen(true);
                            }
                        }}
                    >
                        <Plus className="w-4 h-4 stroke-[2.5]" />
                        <span>{activeTab === 'cities' ? 'Add City' : 'Add Airport'}</span>
                    </Button>
                </div>
            </div>

            {/* Quick Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div 
                    onClick={() => setActiveTab('cities')}
                    className={`bg-surface border rounded-2xl p-4 shadow-xs flex items-center justify-between cursor-pointer transition-all ${
                        activeTab === 'cities' ? 'border-primary ring-2 ring-primary/20' : 'border-outline-variant/30 hover:border-outline-variant/60'
                    }`}
                >
                    <div className="flex items-center gap-3.5">
                        <div className="w-11 h-11 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                            <Building2 className="w-6 h-6" />
                        </div>
                        <div>
                            <span className="text-xs font-semibold text-outline block">Destination Cities</span>
                            <span className="text-2xl font-extrabold text-foreground tracking-tight">
                                {cities.length || 0}+
                            </span>
                        </div>
                    </div>
                    <span className="text-xs font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-lg">
                        {activeTab === 'cities' ? 'Active Tab' : 'View Cities'}
                    </span>
                </div>

                <div 
                    onClick={() => setActiveTab('airports')}
                    className={`bg-surface border rounded-2xl p-4 shadow-xs flex items-center justify-between cursor-pointer transition-all ${
                        activeTab === 'airports' ? 'border-primary ring-2 ring-primary/20' : 'border-outline-variant/30 hover:border-outline-variant/60'
                    }`}
                >
                    <div className="flex items-center gap-3.5">
                        <div className="w-11 h-11 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                            <Plane className="w-6 h-6" />
                        </div>
                        <div>
                            <span className="text-xs font-semibold text-outline block">Active Airports</span>
                            <span className="text-2xl font-extrabold text-foreground tracking-tight">
                                {airports.length || 0}
                            </span>
                        </div>
                    </div>
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg">
                        {activeTab === 'airports' ? 'Active Tab' : 'View Airports'}
                    </span>
                </div>
            </div>

            {/* Segmented Tab Switcher */}
            <div className="flex border-b border-outline-variant/30 gap-6">
                <button
                    type="button"
                    onClick={() => setActiveTab('cities')}
                    className={`flex items-center gap-2 pb-3 font-bold text-sm transition-colors border-b-2 cursor-pointer ${
                        activeTab === 'cities'
                            ? 'border-primary text-primary'
                            : 'border-transparent text-tertiary hover:text-foreground'
                    }`}
                >
                    <Building2 className="w-4 h-4" />
                    <span>Cities ({cities.length})</span>
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab('airports')}
                    className={`flex items-center gap-2 pb-3 font-bold text-sm transition-colors border-b-2 cursor-pointer ${
                        activeTab === 'airports'
                            ? 'border-primary text-primary'
                            : 'border-transparent text-tertiary hover:text-foreground'
                    }`}
                >
                    <Plane className="w-4 h-4" />
                    <span>Airports ({airports.length})</span>
                </button>
            </div>

            {/* ── CITIES TAB ──────────────────────────────────────────────── */}
            {activeTab === 'cities' && (
                <div className="space-y-4">
                    {/* Search Bar */}
                    <div className="bg-surface border border-outline-variant/30 rounded-2xl p-4 shadow-xs">
                        <div className="max-w-md">
                            <TextField className="w-full flex flex-col gap-1">
                                <Label className="sr-only">Search Cities</Label>
                                <div className="relative flex items-center">
                                    <Search className="w-4 h-4 text-tertiary absolute left-3 pointer-events-none" />
                                    <Input
                                        aria-label="Search cities"
                                        value={citySearchKeyword}
                                        placeholder="Search by city name or code..."
                                        variant="secondary"
                                        className="rounded-xl pl-9 text-sm"
                                        onChange={(e) => {
                                            setCitySearchKeyword(e.target.value);
                                            setCityPage(0);
                                        }}
                                    />
                                </div>
                            </TextField>
                        </div>
                    </div>

                    {/* Cities Table */}
                    {citiesLoading && cities.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-48 bg-surface border border-outline-variant/30 rounded-2xl text-tertiary gap-3">
                            <RefreshCw className="w-6 h-6 animate-spin text-primary" />
                            <p className="text-sm font-medium">Loading destination cities...</p>
                        </div>
                    ) : cities.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-48 bg-surface border border-outline-variant/30 rounded-2xl text-tertiary gap-2 p-6 text-center">
                            <Building2 className="w-8 h-8 opacity-40" />
                            <p className="text-base font-semibold text-foreground">No cities found</p>
                            <p className="text-xs text-outline">Create a new city or adjust your search term.</p>
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-outline-variant/30 overflow-hidden bg-surface shadow-xs">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="bg-surface-variant/60 text-tertiary text-xs uppercase tracking-wider border-b border-outline-variant/30">
                                        <th className="text-left px-5 py-3.5 font-bold">City</th>
                                        <th className="text-left px-5 py-3.5 font-bold">Code</th>
                                        <th className="text-left px-5 py-3.5 font-bold">Country</th>
                                        <th className="text-left px-5 py-3.5 font-bold">Region &amp; Timezone</th>
                                        <th className="text-right px-5 py-3.5 font-bold">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-outline-variant/20">
                                    {cities.map((city) => (
                                        <tr key={city.id} className="hover:bg-surface-variant/30 transition-colors">
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-2.5">
                                                    <div className="w-8 h-8 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                                                        <Building2 className="w-4 h-4" />
                                                    </div>
                                                    <span className="font-bold text-foreground">{city.name}</span>
                                                </div>
                                            </td>
                                            <td className="px-5 py-4">
                                                <span className="font-mono text-xs bg-surface-variant px-2.5 py-1 rounded-md font-bold text-primary">
                                                    {city.cityCode}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-1.5 text-xs text-foreground font-medium">
                                                    <Globe className="w-3.5 h-3.5 text-tertiary shrink-0" />
                                                    <span>{city.countryName}</span>
                                                    <span className="text-outline font-mono">({city.countryCode})</span>
                                                </div>
                                            </td>
                                            <td className="px-5 py-4 text-xs text-outline">
                                                <div>Region: <span className="font-mono text-foreground">{city.regionCode || '—'}</span></div>
                                                <div>TZ: <span className="font-mono text-foreground">{city.timeZoneOffset || '—'}</span></div>
                                            </td>
                                            <td className="px-5 py-4 text-right">
                                                <div className="flex items-center justify-end gap-1">
                                                    <button
                                                        type="button"
                                                        title="Edit City"
                                                        onClick={() => {
                                                            setSelectedCityForEdit(city);
                                                            setIsCityDrawerOpen(true);
                                                        }}
                                                        className="p-2 rounded-lg text-tertiary hover:bg-surface-variant hover:text-foreground transition-colors cursor-pointer"
                                                    >
                                                        <Edit2 className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        title="Delete City"
                                                        onClick={() => handleDeleteCity(city)}
                                                        className="p-2 rounded-lg text-tertiary hover:bg-danger/10 hover:text-danger transition-colors cursor-pointer"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* City Pagination */}
                    {cityTotalPages > 1 && (
                        <div className="flex items-center justify-between bg-surface border border-outline-variant/30 rounded-2xl px-4 py-3 shadow-xs">
                            <p className="text-xs font-medium text-outline">
                                Page <span className="font-bold text-foreground">{cityPage + 1}</span> of <span className="font-bold text-foreground">{cityTotalPages}</span>
                            </p>
                            <div className="flex gap-2">
                                <Button
                                    size="sm"
                                    className="h-8 px-3 rounded-xl bg-surface-variant text-tertiary hover:bg-outline-variant/40 cursor-pointer flex items-center gap-1 text-xs font-semibold"
                                    isDisabled={cityPage === 0}
                                    onPress={() => setCityPage((p) => p - 1)}
                                >
                                    <ChevronLeft className="w-3.5 h-3.5" />
                                    <span>Prev</span>
                                </Button>
                                <Button
                                    size="sm"
                                    className="h-8 px-3 rounded-xl bg-surface-variant text-tertiary hover:bg-outline-variant/40 cursor-pointer flex items-center gap-1 text-xs font-semibold"
                                    isDisabled={cityPage >= cityTotalPages - 1}
                                    onPress={() => setCityPage((p) => p + 1)}
                                >
                                    <span>Next</span>
                                    <ChevronRight className="w-3.5 h-3.5" />
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* ── AIRPORTS TAB ────────────────────────────────────────────── */}
            {activeTab === 'airports' && (
                <div className="space-y-4">
                    {/* Search & City Filter Bar */}
                    <div className="bg-surface border border-outline-variant/30 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row gap-3">
                        <div className="flex-1 max-w-md">
                            <TextField className="w-full flex flex-col gap-1">
                                <Label className="sr-only">Search Airports</Label>
                                <div className="relative flex items-center">
                                    <Search className="w-4 h-4 text-tertiary absolute left-3 pointer-events-none" />
                                    <Input
                                        aria-label="Search airports"
                                        value={airportSearchTerm}
                                        placeholder="Search by name, IATA, or city..."
                                        variant="secondary"
                                        className="rounded-xl pl-9 text-sm"
                                        onChange={(e) => setAirportSearchTerm(e.target.value)}
                                    />
                                </div>
                            </TextField>
                        </div>
                        <div className="w-full sm:w-64">
                            <select
                                aria-label="Filter by City"
                                value={airportCityFilter}
                                onChange={(e) =>
                                    setAirportCityFilter(
                                        e.target.value === 'ALL' ? 'ALL' : Number(e.target.value)
                                    )
                                }
                                className="w-full h-10 px-3 rounded-xl bg-surface-variant/50 border border-outline-variant/30 text-sm font-semibold text-foreground focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
                            >
                                <option value="ALL">All Cities ({airports.length} airports)</option>
                                {cities.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name} ({c.cityCode})
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Airports Table */}
                    {airportsLoading && airports.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-48 bg-surface border border-outline-variant/30 rounded-2xl text-tertiary gap-3">
                            <RefreshCw className="w-6 h-6 animate-spin text-primary" />
                            <p className="text-sm font-medium">Loading airport network...</p>
                        </div>
                    ) : filteredAirports.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-48 bg-surface border border-outline-variant/30 rounded-2xl text-tertiary gap-2 p-6 text-center">
                            <Plane className="w-8 h-8 opacity-40" />
                            <p className="text-base font-semibold text-foreground">No airports found</p>
                            <p className="text-xs text-outline">No airports match your criteria.</p>
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-outline-variant/30 overflow-hidden bg-surface shadow-xs">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="bg-surface-variant/60 text-tertiary text-xs uppercase tracking-wider border-b border-outline-variant/30">
                                        <th className="text-left px-5 py-3.5 font-bold">IATA Code</th>
                                        <th className="text-left px-5 py-3.5 font-bold">Airport Name</th>
                                        <th className="text-left px-5 py-3.5 font-bold">City &amp; Country</th>
                                        <th className="text-left px-5 py-3.5 font-bold">Coordinates</th>
                                        <th className="text-right px-5 py-3.5 font-bold">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-outline-variant/20">
                                    {filteredAirports.map((airport) => (
                                        <tr key={airport.id} className="hover:bg-surface-variant/30 transition-colors">
                                            <td className="px-5 py-4">
                                                <span className="font-mono text-xs font-bold bg-primary/10 text-primary px-2.5 py-1 rounded-md border border-primary/20">
                                                    {airport.iataCode}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4">
                                                <div className="font-bold text-foreground text-sm">{airport.name}</div>
                                                {airport.detailedName && (
                                                    <div className="text-xs text-outline">{airport.detailedName}</div>
                                                )}
                                            </td>
                                            <td className="px-5 py-4">
                                                <div className="text-xs text-foreground font-semibold">
                                                    {airport.city?.name || '—'}
                                                </div>
                                                <div className="text-xs text-outline">
                                                    {airport.city?.countryName || airport.country || ''}
                                                </div>
                                            </td>
                                            <td className="px-5 py-4 text-xs text-outline">
                                                {airport.geoCode?.latitude != null && airport.geoCode?.longitude != null ? (
                                                    <div className="flex items-center gap-1.5 font-mono">
                                                        <Compass className="w-3.5 h-3.5 text-primary shrink-0" />
                                                        <span>
                                                            {airport.geoCode.latitude.toFixed(4)}, {airport.geoCode.longitude.toFixed(4)}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span>—</span>
                                                )}
                                            </td>
                                            <td className="px-5 py-4 text-right">
                                                <div className="flex items-center justify-end gap-1">
                                                    <button
                                                        type="button"
                                                        title="Edit Airport"
                                                        onClick={() => {
                                                            setSelectedAirportForEdit(airport);
                                                            setIsAirportDrawerOpen(true);
                                                        }}
                                                        className="p-2 rounded-lg text-tertiary hover:bg-surface-variant hover:text-foreground transition-colors cursor-pointer"
                                                    >
                                                        <Edit2 className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        title="Delete Airport"
                                                        onClick={() => handleDeleteAirport(airport)}
                                                        className="p-2 rounded-lg text-tertiary hover:bg-danger/10 hover:text-danger transition-colors cursor-pointer"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* City Drawer */}
            <CityDrawer
                cityData={selectedCityForEdit}
                isOpen={isCityDrawerOpen}
                onClose={(needRefresh) => {
                    setIsCityDrawerOpen(false);
                    setSelectedCityForEdit(null);
                    if (needRefresh) fetchCities();
                }}
            />

            {/* Airport Drawer */}
            <AirportDrawer
                airportData={selectedAirportForEdit}
                preselectedCityId={null}
                isOpen={isAirportDrawerOpen}
                onClose={(needRefresh) => {
                    setIsAirportDrawerOpen(false);
                    setSelectedAirportForEdit(null);
                    if (needRefresh) fetchAirports();
                }}
            />
        </div>
    );
};

export default LocationsManagement;
