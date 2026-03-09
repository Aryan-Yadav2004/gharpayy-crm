import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { API_BASE_URL } from '../config';
import { useUser } from '../UserContext';
import { ArrowLeft, User, Phone, Mail, MapPin, Calendar, CheckSquare, MessageCircle } from 'lucide-react';

const LeadDetails = () => {
    const { id } = useParams();
    const { user } = useUser();
    const [lead, setLead] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(`${API_BASE_URL}/api/leads/${id}`)
            .then(res => res.json())
            .then(data => {
                setLead(data);
                setLoading(false);
            })
            .catch(console.error);
    }, [id]);

    const handleWhatsApp = async () => {
        if (!lead || !lead.phone) return;

        // Log interaction on backend
        fetch(`${API_BASE_URL}/api/leads/${id}/interact`, { method: 'POST' }).catch(console.error);

        // Open WhatsApp
        const waUrl = `https://wa.me/${lead.phone.replace(/[^0-9]/g, '')}?text=Hi ${encodeURIComponent(lead.name)}, I'm reaching out from Gharpayy regarding your PG requirement.`;
        window.open(waUrl, '_blank');

        // Optimistically update local state so we don't need to refetch
        setLead(prev => ({ ...prev, last_interacted_at: new Date().toISOString() }));
    };

    if (loading) return <div className="p-8"><div className="animate-pulse h-8 w-48 bg-slate-200 rounded"></div></div>;

    if (!lead || lead.error) {
        return <div className="p-8 text-center text-slate-500">Lead not found or you don't have permission.</div>;
    }

    return (
        <div className="p-8 max-w-4xl mx-auto">
            <Link to="/pipeline" className="flex items-center gap-2 text-slate-500 hover:text-slate-900 mb-6 font-medium w-max">
                <ArrowLeft size={16} /> Back to Pipeline
            </Link>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                {/* Header */}
                <div className="bg-slate-50 p-6 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-2xl font-bold uppercase">
                            {lead.name.charAt(0)}
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-slate-900">{lead.name}</h1>
                            <div className="flex items-center gap-3 text-slate-500 mt-1 text-sm font-medium">
                                <span className="flex items-center gap-1"><Phone size={14} /> {lead.phone}</span>
                                {lead.email && <span className="flex items-center gap-1"><Mail size={14} /> {lead.email}</span>}
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 w-full md:w-auto">
                        <span className="px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-sm font-bold border border-amber-200 uppercase tracking-wide">
                            {lead.status}
                        </span>
                        <button
                            onClick={handleWhatsApp}
                            className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#128C7E] text-white px-4 py-2 rounded-lg font-bold transition-colors shadow-sm"
                        >
                            <MessageCircle size={18} /> WhatsApp
                        </button>
                    </div>
                </div>

                {/* Details Grid */}
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Primary Reqs */}
                    <div className="space-y-6">
                        <div>
                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                                <User size={16} /> Accommodation Details
                            </h3>
                            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 space-y-3">
                                <div className="flex justify-between border-b border-slate-200 pb-2">
                                    <span className="text-slate-500 font-medium text-sm">Looking For</span>
                                    <span className="text-slate-900 font-semibold capitalize">{lead.looking_for || 'Not specified'}</span>
                                </div>
                                <div className="flex justify-between border-b border-slate-200 pb-2">
                                    <span className="text-slate-500 font-medium text-sm">Room Type</span>
                                    <span className="text-slate-900 font-semibold">{lead.accommodation || 'Not specified'}</span>
                                </div>
                                <div className="flex justify-between border-b border-slate-200 pb-2">
                                    <span className="text-slate-500 font-medium text-sm">Members</span>
                                    <span className="text-slate-900 font-semibold">{lead.no_of_members || 1} Person(s)</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-500 font-medium text-sm">Shift Date</span>
                                    <span className="text-slate-900 font-semibold">
                                        {lead.shift_date ? new Date(lead.shift_date).toLocaleDateString() : 'Not specified'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div>
                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                                <MapPin size={16} /> Location Preferences
                            </h3>
                            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                                <p className="text-slate-900 font-medium text-sm whitespace-pre-wrap">
                                    {lead.office_address || <span className="text-slate-400 italic">No specific location or landmark provided.</span>}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Secondary Reqs */}
                    <div className="space-y-6">
                        <div>
                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                                <CheckSquare size={16} /> Amenities Required
                            </h3>
                            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 flex flex-wrap gap-2">
                                {lead.amenities ? lead.amenities.split(',').map(a => (
                                    <span key={a.trim()} className="px-3 py-1 bg-white border border-slate-200 text-sm font-medium text-slate-700 rounded-lg shadow-sm">
                                        {a.trim()}
                                    </span>
                                )) : <span className="text-slate-400 text-sm italic">No specific amenities requested.</span>}
                            </div>
                        </div>

                        <div>
                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                                <Calendar size={16} /> CRM Metadata
                            </h3>
                            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 space-y-3">
                                <div className="flex justify-between border-b border-slate-200 pb-2">
                                    <span className="text-slate-500 font-medium text-sm">Assigned To</span>
                                    <span className="text-slate-900 font-semibold">{lead.agent_name || 'Unassigned'}</span>
                                </div>
                                <div className="flex justify-between border-b border-slate-200 pb-2">
                                    <span className="text-slate-500 font-medium text-sm">Lead Source</span>
                                    <span className="text-slate-900 font-semibold">{lead.source}</span>
                                </div>
                                <div className="flex justify-between border-b border-slate-200 pb-2">
                                    <span className="text-slate-500 font-medium text-sm">Captured On</span>
                                    <span className="text-slate-900 font-semibold">{new Date(lead.created_at).toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-500 font-medium text-sm">Last Interacted</span>
                                    <span className="text-slate-900 font-semibold text-blue-600">
                                        {lead.last_interacted_at ? new Date(lead.last_interacted_at).toLocaleString() : 'Never'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LeadDetails;
