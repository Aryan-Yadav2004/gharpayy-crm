import { useState, useEffect } from 'react';
import { UserCircle, MapPin, CalendarPlus, Check, X, MessageCircle, Clock } from 'lucide-react';
import { API_BASE_URL } from '../config';
import { useUser } from '../UserContext';
import { Link } from 'react-router-dom';

const STAGES = [
    'New Lead', 'Contacted', 'Requirement Collected', 'Property Suggested',
    'Visit Scheduled', 'Visit Completed', 'Booked', 'Lost'
];

const Pipeline = () => {
    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(true);

    // Modal State for Visit Scheduling
    const [selectedLead, setSelectedLead] = useState(null);
    const { user } = useUser();

    const fetchLeads = () => {
        fetch(`${API_BASE_URL}/api/leads?role=${user.role}&agentId=${user.id}`)
            .then(res => res.json())
            .then(data => { setLeads(data); setLoading(false); })
            .catch(console.error);
    };

    useEffect(() => { fetchLeads(); }, []);

    const updateStage = async (id, newStage) => {
        try {
            await fetch(`${API_BASE_URL}/api/leads/${id}/stage`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStage })
            });
            fetchLeads(); // refresh
        } catch (err) {
            console.error(err);
        }
    };

    const handleWhatsApp = async (lead) => {
        if (!lead || !lead.phone) return;
        fetch(`${API_BASE_URL}/api/leads/${lead.id}/interact`, { method: 'POST' }).catch(console.error);
        const waUrl = `https://wa.me/${lead.phone.replace(/[^0-9]/g, '')}?text=Hi ${encodeURIComponent(lead.name)}, I'm reaching out from Gharpayy regarding your PG requirement.`;
        window.open(waUrl, '_blank');
        fetchLeads(); // refresh to get new interacted time
    };

    const scheduleVisit = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        try {
            await fetch(`${API_BASE_URL}/api/visits`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    lead_id: selectedLead.id,
                    agent_id: selectedLead.assigned_agent_id,
                    property_name: formData.get('property_name'),
                    scheduled_at: formData.get('scheduled_at')
                })
            });
            setSelectedLead(null);
            fetchLeads();
        } catch (err) {
            console.error(err);
        }
    };

    if (loading) return <div className="p-8"><div className="animate-pulse h-8 w-48 bg-slate-200 rounded"></div></div>;

    return (
        <div className="p-8 max-w-7xl mx-auto flex flex-col h-full">
            <div className="mb-6 flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Pipeline</h1>
                    <p className="text-slate-500 mt-1">Manage and move leads across stages.</p>
                </div>
            </div>

            <div className="flex-1 overflow-x-auto pb-4">
                <div className="flex gap-6 h-full items-start min-w-[1200px]">
                    {STAGES.map(stage => {
                        const stageLeads = leads.filter(l => l.status === stage);
                        return (
                            <div key={stage} className="w-80 flex-shrink-0 bg-slate-100/50 rounded-2xl p-4 flex flex-col max-h-full border border-slate-200">
                                <div className="flex justify-between items-center mb-4 px-2">
                                    <h3 className="font-bold text-slate-700">{stage}</h3>
                                    <span className="bg-white text-slate-500 text-xs font-bold px-2 py-1 rounded-full shadow-sm">{stageLeads.length}</span>
                                </div>

                                <div className="flex flex-col gap-3 overflow-y-auto pr-1">
                                    {stageLeads.length === 0 ? (
                                        <div className="text-center py-8 text-sm text-slate-400 font-medium border-2 border-dashed border-slate-200 rounded-xl">No leads</div>
                                    ) : stageLeads.map(lead => (
                                        <div key={lead.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow group relative flex flex-col gap-3">
                                            <div>
                                                <div className="flex justify-between items-start">
                                                    <Link to={`/leads/${lead.id}`} className="hover:text-blue-600 transition-colors">
                                                        <h4 className="font-bold text-slate-900 leading-tight">{lead.name}</h4>
                                                    </Link>
                                                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">{lead.source}</span>
                                                </div>
                                                <p className="text-sm text-slate-500 mt-1">{lead.phone}</p>
                                            </div>

                                            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                                                <div className="flex flex-col gap-1">
                                                    <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                                                        <UserCircle size={14} />
                                                        {lead.agent_name || 'Unassigned'}
                                                    </div>
                                                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-medium bg-slate-50 px-1 py-0.5 w-max rounded">
                                                        <Clock size={10} />
                                                        {lead.last_interacted_at ? `${Math.floor((new Date() - new Date(lead.last_interacted_at)) / (1000 * 60 * 60))}h ago` : 'Never'}
                                                    </div>
                                                </div>

                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleWhatsApp(lead)}
                                                        className="text-xs bg-[#25D366]/10 text-[#128C7E] hover:bg-[#25D366]/20 p-1.5 rounded-md transition-colors"
                                                        title="WhatsApp"
                                                    >
                                                        <MessageCircle size={14} />
                                                    </button>
                                                    <div className="flex opacity-0 group-hover:opacity-100 transition-opacity gap-1">
                                                        {stage === 'Visit Completed' ? (
                                                            <>
                                                                <button
                                                                    onClick={() => updateStage(lead.id, 'Booked')}
                                                                    className="text-xs bg-emerald-600 text-white px-2 py-1 rounded hover:bg-emerald-700 font-medium transition-colors shadow-sm"
                                                                >
                                                                    Booked
                                                                </button>
                                                                <button
                                                                    onClick={() => updateStage(lead.id, 'Lost')}
                                                                    className="text-xs bg-red-600 text-white px-2 py-1 rounded hover:bg-red-700 font-medium transition-colors shadow-sm"
                                                                >
                                                                    Lost
                                                                </button>
                                                            </>
                                                        ) : (
                                                            STAGES.indexOf(stage) < STAGES.length - 1 && stage !== 'Visit Scheduled' && stage !== 'Booked' && (
                                                                <button
                                                                    onClick={() => updateStage(lead.id, STAGES[STAGES.indexOf(stage) + 1])}
                                                                    className="text-xs bg-slate-900 text-white px-2 py-1 rounded hover:bg-slate-800 transition-colors shadow-sm"
                                                                >
                                                                    Move →
                                                                </button>
                                                            )
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            {stage === 'Property Suggested' && (
                                                <button
                                                    onClick={() => setSelectedLead(lead)}
                                                    className="w-full mt-2 flex items-center justify-center gap-2 bg-blue-50 text-blue-700 hover:bg-blue-100 py-1.5 rounded-lg text-sm font-semibold transition-colors"
                                                >
                                                    <CalendarPlus size={16} /> Schedule Visit
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {selectedLead && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                            <h3 className="font-bold text-lg text-slate-900">Schedule Visit for {selectedLead.name}</h3>
                            <button onClick={() => setSelectedLead(null)} className="text-slate-400 hover:text-slate-700"><X size={20} /></button>
                        </div>
                        <form onSubmit={scheduleVisit} className="p-6 flex flex-col gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2"><MapPin size={16} /> Property Details</label>
                                <input required name="property_name" type="text" placeholder="e.g. HSR Layout PG 1, BTM Paradise" className="w-full border border-slate-300 rounded-lg px-4 py-2 text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2"><CalendarPlus size={16} /> Date & Time</label>
                                <input required name="scheduled_at" type="datetime-local" className="w-full border border-slate-300 rounded-lg px-4 py-2 text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
                            </div>
                            <div className="pt-2 flex gap-3">
                                <button type="button" onClick={() => setSelectedLead(null)} className="flex-1 py-2 rounded-lg font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors">Cancel</button>
                                <button type="submit" className="flex-1 py-2 rounded-lg font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-sm focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">Confirm Schedule</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Pipeline;
