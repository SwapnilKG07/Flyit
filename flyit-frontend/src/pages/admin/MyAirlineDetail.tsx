import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getMyAirline, updateMyAirline, createMyAirline } from '../../api/airlineApi';
import type { AirlineResponse, AirlineRequest } from '../../types';
import { 
    Pencil, 
    Globe, 
    Mail, 
    Phone, 
    Clock, 
    Image as ImageIcon, 
    Save 
} from 'lucide-react';

const MyAirlineDetail: React.FC = () => {
    const [airline, setAirline] = useState<AirlineResponse | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [saving, setSaving] = useState<boolean>(false);

    // Section edit toggles
    const [isEditingGeneral, setIsEditingGeneral] = useState(false);
    const [isEditingContact, setIsEditingContact] = useState(false);

    // Form inputs
    const [name, setName] = useState('');
    const [alias, setAlias] = useState('');
    const [iataCode, setIataCode] = useState('');
    const [icaoCode, setIcaoCode] = useState('');
    const [alliance, setAlliance] = useState('');
    const [logoUrl, setLogoUrl] = useState('');
    const [website, setWebsite] = useState('');
    const [supportEmail, setSupportEmail] = useState('');
    const [supportPhone, setSupportPhone] = useState('');
    const [supportHours, setSupportHours] = useState('');

    const fetchAirline = async () => {
        try {
            setLoading(true);
            const data = await getMyAirline();
            setAirline(data);
            setName(data.name || '');
            setAlias(data.alias || '');
            setIataCode(data.iataCode || '');
            setIcaoCode(data.icaoCode || '');
            setAlliance(data.alliance || '');
            setLogoUrl(data.logoUrl || '');
            setWebsite(data.website || '');
            setSupportEmail(data.support?.email || '');
            setSupportPhone(data.support?.phone || '');
            setSupportHours(data.support?.hours || '');
        } catch {
            // No airline created yet - prompt owner to complete onboarding
            setAirline(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAirline();
    }, []);

    const handleCreateAirline = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !iataCode.trim() || !icaoCode.trim()) {
            toast.error('Airline Name, 2-letter IATA code, and 3-letter ICAO code are required.');
            return;
        }
        setSaving(true);
        try {
            const request: AirlineRequest = {
                name: name.trim(),
                alias: alias.trim() || undefined,
                iataCode: iataCode.trim().toUpperCase(),
                icaoCode: icaoCode.trim().toUpperCase(),
                alliance: alliance.trim() || undefined,
                logoUrl: logoUrl.trim() || undefined,
                website: website.trim() || undefined,
                supportEmail: supportEmail.trim() || undefined,
                supportPhone: supportPhone.trim() || undefined,
                supportHours: supportHours.trim() || undefined,
                status: 'ACTIVE' as any,
            };
            const created = await createMyAirline(request);
            setAirline(created);
            toast.success('Congratulations! Your airline profile has been registered successfully.');
        } catch (err: any) {
            toast.error(err?.response?.data?.message || 'Failed to create airline profile.');
        } finally {
            setSaving(false);
        }
    };

    const handleSave = async (sectionName: string) => {
        if (!airline) return;
        setSaving(true);
        try {
            const request: AirlineRequest = {
                name: name.trim() || airline.name,
                alias: alias.trim() || undefined,
                iataCode: (iataCode.trim() || airline.iataCode).toUpperCase(),
                icaoCode: (icaoCode.trim() || airline.icaoCode || 'FLY').toUpperCase(),
                alliance: alliance.trim() || undefined,
                logoUrl: logoUrl.trim() || undefined,
                website: website.trim() || undefined,
                status: airline.status,
                headquarterCityId: airline.headquarterCityId,
                supportEmail: supportEmail.trim() || undefined,
                supportPhone: supportPhone.trim() || undefined,
                supportHours: supportHours.trim() || undefined,
            };

            const updated = await updateMyAirline(request);
            setAirline(updated);
            setIsEditingGeneral(false);
            setIsEditingContact(false);
            toast.success(`${sectionName} updated successfully!`);
        } catch (err: any) {
            toast.error(err?.response?.data?.message || 'Failed to update airline information.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-24 text-outline">
                <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin mb-3" />
                <p className="text-sm font-semibold">Loading airline profile...</p>
            </div>
        );
    }

    if (!airline) {
        return (
            <div className="max-w-3xl mx-auto space-y-6 pb-12">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Welcome to Flyit</h1>
                    <p className="text-sm text-outline mt-1">Register your airline to start configuring fleet, routes, and schedules.</p>
                </div>

                <div className="bg-surface border border-outline-variant/30 rounded-2xl p-6 sm:p-8 shadow-sm">
                    <form onSubmit={handleCreateAirline} className="space-y-5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-bold text-foreground uppercase tracking-wider block mb-1">
                                    Airline Name *
                                </label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="e.g. JetStream Airways"
                                    required
                                    className="w-full h-10 px-3 rounded-lg border border-outline-variant bg-surface text-foreground text-sm focus:border-primary focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-bold text-foreground uppercase tracking-wider block mb-1">
                                    Known As / Alias
                                </label>
                                <input
                                    type="text"
                                    value={alias}
                                    onChange={(e) => setAlias(e.target.value)}
                                    placeholder="e.g. JetStream"
                                    className="w-full h-10 px-3 rounded-lg border border-outline-variant bg-surface text-foreground text-sm focus:border-primary focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-bold text-foreground uppercase tracking-wider block mb-1">
                                    IATA Code (2 chars) *
                                </label>
                                <input
                                    type="text"
                                    maxLength={2}
                                    value={iataCode}
                                    onChange={(e) => setIataCode(e.target.value.toUpperCase())}
                                    placeholder="e.g. JS"
                                    required
                                    className="w-full h-10 px-3 rounded-lg border border-outline-variant bg-surface text-foreground text-sm font-mono uppercase focus:border-primary focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-bold text-foreground uppercase tracking-wider block mb-1">
                                    ICAO Code (3 chars) *
                                </label>
                                <input
                                    type="text"
                                    maxLength={3}
                                    value={icaoCode}
                                    onChange={(e) => setIcaoCode(e.target.value.toUpperCase())}
                                    placeholder="e.g. JST"
                                    required
                                    className="w-full h-10 px-3 rounded-lg border border-outline-variant bg-surface text-foreground text-sm font-mono uppercase focus:border-primary focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-bold text-foreground uppercase tracking-wider block mb-1">
                                    Official Website
                                </label>
                                <input
                                    type="url"
                                    value={website}
                                    onChange={(e) => setWebsite(e.target.value)}
                                    placeholder="https://jetstream.example.com"
                                    className="w-full h-10 px-3 rounded-lg border border-outline-variant bg-surface text-foreground text-sm focus:border-primary focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-bold text-foreground uppercase tracking-wider block mb-1">
                                    Logo URL
                                </label>
                                <input
                                    type="url"
                                    value={logoUrl}
                                    onChange={(e) => setLogoUrl(e.target.value)}
                                    placeholder="https://example.com/logo.png"
                                    className="w-full h-10 px-3 rounded-lg border border-outline-variant bg-surface text-foreground text-sm focus:border-primary focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-bold text-foreground uppercase tracking-wider block mb-1">
                                    Support Email
                                </label>
                                <input
                                    type="email"
                                    value={supportEmail}
                                    onChange={(e) => setSupportEmail(e.target.value)}
                                    placeholder="support@jetstream.example.com"
                                    className="w-full h-10 px-3 rounded-lg border border-outline-variant bg-surface text-foreground text-sm focus:border-primary focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-bold text-foreground uppercase tracking-wider block mb-1">
                                    Support Phone
                                </label>
                                <input
                                    type="tel"
                                    value={supportPhone}
                                    onChange={(e) => setSupportPhone(e.target.value)}
                                    placeholder="+1 800 555 0199"
                                    className="w-full h-10 px-3 rounded-lg border border-outline-variant bg-surface text-foreground text-sm focus:border-primary focus:outline-none"
                                />
                            </div>
                        </div>

                        <div className="pt-4 border-t border-outline-variant/30 flex justify-end">
                            <button
                                type="submit"
                                disabled={saving}
                                className="px-6 h-11 bg-primary text-on-primary font-bold rounded-lg cursor-pointer hover:bg-primary/90 transition-all flex items-center gap-2 shadow-xs disabled:opacity-50"
                            >
                                {saving ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                        <span>Registering...</span>
                                    </>
                                ) : (
                                    <>
                                        <Save className="w-4 h-4" />
                                        <span>Complete Registration</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto space-y-6 pb-12">
            {/* Header */}
            <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Airline Profile</h1>
                <p className="text-sm text-outline mt-1">Manage your airline's public identity and contact information.</p>
            </div>

            {/* 1. General Information Card */}
            <div className="bg-surface border border-outline-variant/30 rounded-2xl p-6 shadow-xs relative">
                <div className="flex items-start justify-between mb-6">
                    <div>
                        <h2 className="text-base font-bold text-foreground">General Information</h2>
                        <p className="text-xs text-outline mt-0.5">Basic details and operational codes.</p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setIsEditingGeneral(!isEditingGeneral)}
                        className="p-2 rounded-lg text-primary hover:bg-primary/10 transition-colors flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
                    >
                        <Pencil className="w-4 h-4" />
                        <span>{isEditingGeneral ? 'Cancel' : 'Edit'}</span>
                    </button>
                </div>

                {!isEditingGeneral ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div>
                            <span className="text-[11px] font-bold text-outline uppercase tracking-wider block mb-1">
                                Airline Name
                            </span>
                            <span className="text-base font-bold text-foreground block">
                                {airline?.name || 'FlyIT Airways'}
                            </span>
                            {airline?.alias && (
                                <span className="text-xs text-outline">Known as {airline.alias}</span>
                            )}
                        </div>

                        <div>
                            <span className="text-[11px] font-bold text-outline uppercase tracking-wider block mb-1">
                                Status
                            </span>
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                {airline?.status || 'ACTIVE'}
                            </span>
                        </div>

                        <div>
                            <span className="text-[11px] font-bold text-outline uppercase tracking-wider block mb-1">
                                IATA Code
                            </span>
                            <span className="text-base font-bold font-mono text-primary block">
                                {airline?.iataCode || 'FL'}
                            </span>
                        </div>

                        <div>
                            <span className="text-[11px] font-bold text-outline uppercase tracking-wider block mb-1">
                                ICAO Code
                            </span>
                            <span className="text-base font-bold font-mono text-primary block">
                                {airline?.icaoCode || 'FLY'}
                            </span>
                        </div>

                        <div>
                            <span className="text-[11px] font-bold text-outline uppercase tracking-wider block mb-1">
                                Alliance
                            </span>
                            <span className="text-sm font-semibold text-foreground block">
                                {airline?.alliance || 'None'}
                            </span>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-bold text-foreground block mb-1">Airline Name</label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl bg-surface-variant/40 border border-outline-variant/40 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-bold text-foreground block mb-1">Brand Alias</label>
                                <input
                                    type="text"
                                    value={alias}
                                    onChange={(e) => setAlias(e.target.value)}
                                    placeholder="e.g. FlyIT"
                                    className="w-full px-3 py-2 rounded-xl bg-surface-variant/40 border border-outline-variant/40 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-bold text-foreground block mb-1">IATA Code (2 Chars)</label>
                                <input
                                    type="text"
                                    maxLength={2}
                                    value={iataCode}
                                    onChange={(e) => setIataCode(e.target.value.toUpperCase())}
                                    className="w-full px-3 py-2 rounded-xl bg-surface-variant/40 border border-outline-variant/40 text-sm font-mono font-bold focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-bold text-foreground block mb-1">ICAO Code (3 Chars)</label>
                                <input
                                    type="text"
                                    maxLength={3}
                                    value={icaoCode}
                                    onChange={(e) => setIcaoCode(e.target.value.toUpperCase())}
                                    className="w-full px-3 py-2 rounded-xl bg-surface-variant/40 border border-outline-variant/40 text-sm font-mono font-bold focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-bold text-foreground block mb-1">Alliance</label>
                                <input
                                    type="text"
                                    value={alliance}
                                    onChange={(e) => setAlliance(e.target.value)}
                                    placeholder="e.g. Star Alliance, Oneworld"
                                    className="w-full px-3 py-2 rounded-xl bg-surface-variant/40 border border-outline-variant/40 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-2 border-t border-outline-variant/20">
                            <button
                                type="button"
                                onClick={() => setIsEditingGeneral(false)}
                                className="px-4 py-2 rounded-xl text-xs font-bold text-outline hover:text-foreground hover:bg-surface-variant/60 cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                disabled={saving}
                                onClick={() => handleSave('General Information')}
                                className="px-5 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold shadow-xs hover:bg-primary/90 transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                            >
                                <Save className="w-3.5 h-3.5" />
                                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* 2. Branding Card */}
            <div className="bg-surface border border-outline-variant/30 rounded-2xl p-6 shadow-xs">
                <div className="mb-6">
                    <h2 className="text-base font-bold text-foreground">Branding</h2>
                    <p className="text-xs text-outline mt-0.5">Public facing assets and web presence.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-[140px_1fr] gap-6 items-start">
                    {/* Logo Preview Box */}
                    <div>
                        <span className="text-[11px] font-bold text-outline uppercase tracking-wider block mb-2">
                            Logo Preview
                        </span>
                        <div className="w-32 h-32 rounded-2xl bg-surface-variant/50 border border-outline-variant/40 flex items-center justify-center p-3 overflow-hidden">
                            {logoUrl ? (
                                <img
                                    src={logoUrl}
                                    alt="Airline Logo Preview"
                                    onError={(e) => {
                                        (e.target as HTMLElement).style.display = 'none';
                                    }}
                                    className="w-full h-full object-contain"
                                />
                            ) : (
                                <div className="flex flex-col items-center justify-center text-outline/50">
                                    <ImageIcon className="w-8 h-8 mb-1" />
                                    <span className="text-[10px] font-semibold">No Logo</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Inputs */}
                    <div className="space-y-4">
                        <div>
                            <label className="text-xs font-bold text-foreground block mb-1">LOGO URL</label>
                            <input
                                type="url"
                                value={logoUrl}
                                onChange={(e) => setLogoUrl(e.target.value)}
                                placeholder="https://example.com/logo.png"
                                className="w-full px-3 py-2.5 rounded-xl bg-surface-variant/40 border border-outline-variant/40 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary"
                            />
                        </div>

                        <div>
                            <label className="text-xs font-bold text-foreground block mb-1">WEBSITE</label>
                            <div className="relative">
                                <Globe className="w-4 h-4 text-outline absolute left-3 top-3 pointer-events-none" />
                                <input
                                    type="url"
                                    value={website}
                                    onChange={(e) => setWebsite(e.target.value)}
                                    placeholder="https://www.flyit.com"
                                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-surface-variant/40 border border-outline-variant/40 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-3">
                            <button
                                type="button"
                                onClick={() => {
                                    setLogoUrl(airline?.logoUrl || '');
                                    setWebsite(airline?.website || '');
                                }}
                                className="px-4 py-2 rounded-xl text-xs font-bold text-outline hover:text-foreground hover:bg-surface-variant/60 cursor-pointer"
                            >
                                Reset
                            </button>
                            <button
                                type="button"
                                disabled={saving}
                                onClick={() => handleSave('Branding')}
                                className="px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-bold shadow-xs hover:bg-primary/90 transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                            >
                                <Save className="w-3.5 h-3.5" />
                                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* 3. Support Contact Card */}
            <div className="bg-surface border border-outline-variant/30 rounded-2xl p-6 shadow-xs">
                <div className="flex items-start justify-between mb-6">
                    <div>
                        <h2 className="text-base font-bold text-foreground">Support Contact</h2>
                        <p className="text-xs text-outline mt-0.5">Passenger assistance and operational helpdesk.</p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setIsEditingContact(!isEditingContact)}
                        className="p-2 rounded-lg text-primary hover:bg-primary/10 transition-colors flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
                    >
                        <Pencil className="w-4 h-4" />
                        <span>{isEditingContact ? 'Cancel' : 'Edit'}</span>
                    </button>
                </div>

                {!isEditingContact ? (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                        <div className="flex items-start gap-3">
                            <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                                <Mail className="w-4 h-4" />
                            </div>
                            <div>
                                <span className="text-[11px] font-bold text-outline uppercase tracking-wider block mb-0.5">
                                    Support Email
                                </span>
                                <span className="text-sm font-semibold text-foreground block">
                                    {airline?.support?.email || 'support@flyit.com'}
                                </span>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                                <Phone className="w-4 h-4" />
                            </div>
                            <div>
                                <span className="text-[11px] font-bold text-outline uppercase tracking-wider block mb-0.5">
                                    Support Phone
                                </span>
                                <span className="text-sm font-semibold text-foreground block">
                                    {airline?.support?.phone || '+1 800-FLY-IT-00'}
                                </span>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                                <Clock className="w-4 h-4" />
                            </div>
                            <div>
                                <span className="text-[11px] font-bold text-outline uppercase tracking-wider block mb-0.5">
                                    Operating Hours
                                </span>
                                <span className="text-sm font-semibold text-foreground block">
                                    {airline?.support?.hours || '24/7 Operations'}
                                </span>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div>
                                <label className="text-xs font-bold text-foreground block mb-1">Support Email</label>
                                <input
                                    type="email"
                                    value={supportEmail}
                                    onChange={(e) => setSupportEmail(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl bg-surface-variant/40 border border-outline-variant/40 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-bold text-foreground block mb-1">Support Phone</label>
                                <input
                                    type="tel"
                                    value={supportPhone}
                                    onChange={(e) => setSupportPhone(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl bg-surface-variant/40 border border-outline-variant/40 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-bold text-foreground block mb-1">Operating Hours</label>
                                <input
                                    type="text"
                                    value={supportHours}
                                    onChange={(e) => setSupportHours(e.target.value)}
                                    placeholder="e.g. 24/7"
                                    className="w-full px-3 py-2 rounded-xl bg-surface-variant/40 border border-outline-variant/40 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-2 border-t border-outline-variant/20">
                            <button
                                type="button"
                                onClick={() => setIsEditingContact(false)}
                                className="px-4 py-2 rounded-xl text-xs font-bold text-outline hover:text-foreground hover:bg-surface-variant/60 cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                disabled={saving}
                                onClick={() => handleSave('Support Contact')}
                                className="px-5 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold shadow-xs hover:bg-primary/90 transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                            >
                                <Save className="w-3.5 h-3.5" />
                                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyAirlineDetail;