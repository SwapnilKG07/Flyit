import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    MapPin,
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
    Shield,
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
    const navigate = useNavigate();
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
        if (!window.confirm(`Are you sure you want to delete ${city.name} (${city.cityCode})?`)) {
            return;
        }
        try {
            await deleteCity(city.id);
            toast.success(`City ${city.name} deleted`);
            fetchCities();
        } catch {
            toast.error('Failed to delete city. Ensure no airports are linked to it.');
        }
    };

    const handleDeleteAirport = async (airport: AirportResponse) => {
        if (!window.confirm(`Are you sure you want to delete airport ${airport.name} (${airport.iataCode})?`)) {
            return;
        }
        try {
            await deleteAirport(airport.id);
            toast.success(`Airport ${airport.name} deleted`);
            fetchAirports();
        } catch {
            toast.error('Failed to delete airport');
        }
    };

    // Filter airports by search term
    const filteredAirports = airports.filter((a) => {
        const query = airportSearchTerm.toLowerCase();
        return (
            a.name.toLowerCase().includes(query) ||
            a.iataCode.toLowerCase().includes(query) ||
            a.city?.name?.toLowerCase().includes(query) ||
            a.city?.countryName?.toLowerCase().includes(query)
        );
    });

    return (
        <div className="min-h-screen bg-background py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                            <MapPin className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-on-surface">Location Management</h1>
                            <p className="text-sm text-tertiary">Airports &amp; Cities Routing Infrastructure</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-auto">
                        <Button
                            size="sm"
                            className="h-9 px-4 text-sm font-semibold rounded-lg bg-surface-variant text-tertiary hover:bg-outline-variant/40 cursor-pointer flex items-center gap-2"
                            onPress={() => navigate('/system/airlines')}
                        >
                            <Shield className="w-4 h-4 text-primary" />
                            Airlines Governance
                        </Button>
                        <Button
                            size="sm"
                            className="h-9 px-4 text-sm font-semibold rounded-lg bg-surface-variant text-tertiary hover:bg-outline-variant/40 cursor-pointer flex items-center gap-2"
                            isDisabled={citiesLoading || airportsLoading}
                            onPress={() => {
                                if (activeTab === 'cities') fetchCities();
                                else fetchAirports();
                            }}
                        >
                            <RefreshCw
                                className={`w-4 h-4 ${(citiesLoading || airportsLoading) ? 'animate-spin' : ''}`}
                            />
                            Refresh
                        </Button>

                        <Button
                            size="sm"
                            variant="primary"
                            className="h-9 px-4 text-sm font-semibold rounded-lg bg-primary text-on-primary hover:bg-primary/90 cursor-pointer flex items-center gap-2"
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
                            <Plus className="w-4 h-4" />
                            {activeTab === 'cities' ? 'Add City' : 'Add Airport'}
                        </Button>
                    </div>
                </div>

                {/* Tabs Switcher */}
                <div className="flex border-b border-outline-variant/30 gap-6">
                    <button
                        type="button"
                        onClick={() => setActiveTab('cities')}
                        className={`flex items-center gap-2 pb-3 font-semibold text-sm transition-colors border-b-2 cursor-pointer ${
                            activeTab === 'cities'
                                ? 'border-primary text-primary'
                                : 'border-transparent text-tertiary hover:text-on-surface'
                        }`}
                    >
                        <Building2 className="w-4 h-4" />
                        Cities
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('airports')}
                        className={`flex items-center gap-2 pb-3 font-semibold text-sm transition-colors border-b-2 cursor-pointer ${
                            activeTab === 'airports'
                                ? 'border-primary text-primary'
                                : 'border-transparent text-tertiary hover:text-on-surface'
                        }`}
                    >
                        <Plane className="w-4 h-4" />
                        Airports
                    </button>
                </div>

                {/* ── CITIES TAB ──────────────────────────────────────────────── */}
                {activeTab === 'cities' && (
                    <div className="space-y-4">
                        {/* Search Bar */}
                        <div className="flex gap-2 max-w-md">
                            <TextField className="w-full flex flex-col gap-1">
                                <Label className="sr-only">Search Cities</Label>
                                <Input
                                    aria-label="Search cities"
                                    value={citySearchKeyword}
                                    placeholder="Search by city name or code..."
                                    variant="secondary"
                                    className="rounded-md"
                                    onChange={(e) => {
                                        setCitySearchKeyword(e.target.value);
                                        setCityPage(0);
                                    }}
                                />
                            </TextField>
                        </div>

                        {/* Cities Table */}
                        {citiesLoading && cities.length === 0 ? (
                            <div className="flex items-center justify-center h-48 text-tertiary">
                                Loading cities...
                            </div>
                        ) : cities.length === 0 ? (
                            <div className="flex items-center justify-center h-48 text-tertiary">
                                No cities found.
                            </div>
                        ) : (
                            <div className="rounded-xl border border-outline-variant/30 overflow-hidden bg-surface">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="bg-surface-variant text-tertiary text-xs uppercase tracking-wide">
                                            <th className="text-left px-5 py-3 font-semibold">City</th>
                                            <th className="text-left px-5 py-3 font-semibold">Code</th>
                                            <th className="text-left px-5 py-3 font-semibold">Country</th>
                                            <th className="text-left px-5 py-3 font-semibold">Region &amp; Timezone</th>
                                            <th className="text-right px-5 py-3 font-semibold">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-outline-variant/20">
                                        {cities.map((city) => (
                                            <tr key={city.id} className="hover:bg-surface-variant/40 transition-colors">
                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-2">
                                                        <Building2 className="w-4 h-4 text-primary shrink-0" />
                                                        <span className="font-semibold text-on-surface">{city.name}</span>
                                                    </div>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <span className="font-mono text-xs bg-surface-variant px-2 py-1 rounded font-semibold text-primary">
                                                        {city.cityCode}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-1.5 text-xs text-on-surface">
                                                        <Globe className="w-3.5 h-3.5 text-tertiary" />
                                                        <span>{city.countryName}</span>
                                                        <span className="text-tertiary font-mono">({city.countryCode})</span>
                                                    </div>
                                                </td>
                                                <td className="px-5 py-4 text-xs text-tertiary">
                                                    <div>Region: {city.regionCode || '—'}</div>
                                                    <div>TZ: {city.timeZoneOffset || '—'}</div>
                                                </td>
                                                <td className="px-5 py-4 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <button
                                                            type="button"
                                                            title="Edit City"
                                                            onClick={() => {
                                                                setSelectedCityForEdit(city);
                                                                setIsCityDrawerOpen(true);
                                                            }}
                                                            className="p-1.5 rounded-md text-tertiary hover:bg-surface-variant hover:text-primary transition-colors cursor-pointer"
                                                        >
                                                            <Edit2 className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            title="Delete City"
                                                            onClick={() => handleDeleteCity(city)}
                                                            className="p-1.5 rounded-md text-tertiary hover:bg-red-500/10 hover:text-red-500 transition-colors cursor-pointer"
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
                            <div className="flex items-center justify-between pt-2">
                                <p className="text-sm text-tertiary">
                                    Page {cityPage + 1} of {cityTotalPages}
                                </p>
                                <div className="flex gap-2">
                                    <Button
                                        size="sm"
                                        className="h-8 px-3 rounded-lg bg-surface-variant text-tertiary cursor-pointer flex items-center gap-1"
                                        isDisabled={cityPage === 0}
                                        onPress={() => setCityPage((p) => p - 1)}
                                    >
                                        <ChevronLeft className="w-4 h-4" />
                                        Prev
                                    </Button>
                                    <Button
                                        size="sm"
                                        className="h-8 px-3 rounded-lg bg-surface-variant text-tertiary cursor-pointer flex items-center gap-1"
                                        isDisabled={cityPage >= cityTotalPages - 1}
                                        onPress={() => setCityPage((p) => p + 1)}
                                    >
                                        Next
                                        <ChevronRight className="w-4 h-4" />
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
                        <div className="flex flex-col sm:flex-row gap-3">
                            <div className="flex-1 max-w-md">
                                <TextField className="w-full flex flex-col gap-1">
                                    <Label className="sr-only">Search Airports</Label>
                                    <Input
                                        aria-label="Search airports"
                                        value={airportSearchTerm}
                                        placeholder="Search by name, IATA, or city..."
                                        variant="secondary"
                                        className="rounded-md"
                                        onChange={(e) => setAirportSearchTerm(e.target.value)}
                                    />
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
                                    className="w-full h-10 px-3 rounded-md bg-surface border border-outline-variant/40 text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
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
                            <div className="flex items-center justify-center h-48 text-tertiary">
                                Loading airports...
                            </div>
                        ) : filteredAirports.length === 0 ? (
                            <div className="flex items-center justify-center h-48 text-tertiary">
                                No airports found matching your criteria.
                            </div>
                        ) : (
                            <div className="rounded-xl border border-outline-variant/30 overflow-hidden bg-surface">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="bg-surface-variant text-tertiary text-xs uppercase tracking-wide">
                                            <th className="text-left px-5 py-3 font-semibold">IATA</th>
                                            <th className="text-left px-5 py-3 font-semibold">Airport Name</th>
                                            <th className="text-left px-5 py-3 font-semibold">City &amp; Country</th>
                                            <th className="text-left px-5 py-3 font-semibold">Coordinates</th>
                                            <th className="text-right px-5 py-3 font-semibold">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-outline-variant/20">
                                        {filteredAirports.map((airport) => (
                                            <tr key={airport.id} className="hover:bg-surface-variant/40 transition-colors">
                                                <td className="px-5 py-4">
                                                    <span className="font-mono text-sm font-bold bg-primary/10 text-primary px-2.5 py-1 rounded">
                                                        {airport.iataCode}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <div className="font-semibold text-on-surface">{airport.name}</div>
                                                    {airport.detailedName && (
                                                        <div className="text-xs text-tertiary">{airport.detailedName}</div>
                                                    )}
                                                </td>
                                                <td className="px-5 py-4">
                                                    <div className="text-xs text-on-surface font-medium">
                                                        {airport.city?.name || '—'}
                                                    </div>
                                                    <div className="text-xs text-tertiary">
                                                        {airport.city?.countryName || airport.country || ''}
                                                    </div>
                                                </td>
                                                <td className="px-5 py-4 text-xs text-tertiary">
                                                    {airport.geoCode?.latitude != null && airport.geoCode?.longitude != null ? (
                                                        <div className="flex items-center gap-1 font-mono">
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
                                                    <div className="flex items-center justify-end gap-2">
                                                        <button
                                                            type="button"
                                                            title="Edit Airport"
                                                            onClick={() => {
                                                                setSelectedAirportForEdit(airport);
                                                                setIsAirportDrawerOpen(true);
                                                            }}
                                                            className="p-1.5 rounded-md text-tertiary hover:bg-surface-variant hover:text-primary transition-colors cursor-pointer"
                                                        >
                                                            <Edit2 className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            title="Delete Airport"
                                                            onClick={() => handleDeleteAirport(airport)}
                                                            className="p-1.5 rounded-md text-tertiary hover:bg-red-500/10 hover:text-red-500 transition-colors cursor-pointer"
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
            </div>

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
