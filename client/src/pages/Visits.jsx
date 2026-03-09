import { useState, useEffect } from 'react';
import { Calendar, Check, X, MapPin, User, Clock } from 'lucide-react';
import { API_BASE_URL } from '../config';
import { useUser } from '../UserContext';

const Visits = () => {
    const [visits, setVisits] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useUser();

    const fetchVisits = () => {
        fetch(`${API_BASE_URL}/api/visits?role=${user.role}&agentId=${user.id}`)
            .then(res => res.json())
            .then(data => {
                // Sort first by pending status, then by time ascending
                const sorted = data.sort((a, b) => {
                    if (a.outcome === 'Pending' && b.outcome !== 'Pending') return -1;
                    if (a.outcome !== 'Pending' && b.outcome === 'Pending') return 1;
                    return new Date(a.scheduled_at) - new Date(b.scheduled_at);
                });
                setVisits(sorted);
                setLoading(false);
            })
            .catch(console.error);
    };

    useEffect(() => { fetchVisits(); }, []);

    const updateOutcome = async (id, outcome) => {
        try {
            await fetch(`${API_BASE_URL}/api/visits/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ outcome })
            });
            fetchVisits();
        } catch (err) {
            console.error(err);
        }
    };

    if (loading) return <div className="p-8"><div className="animate-pulse h-8 w-48 bg-slate-200 rounded"></div></div>;

    return (
        <div className="p-8 max-w-5xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Scheduled Visits</h1>
                <p className="text-slate-500 mt-1">Manage physical property visits and mark outcomes.</p>
            </div>

            <div className="flex flex-col gap-4">
                {visits.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
                        <Calendar className="mx-auto text-slate-300 mb-4" size={48} />
                        <h3 className="text-lg font-bold text-slate-900">No visits scheduled</h3>
                        <p className="text-slate-500 mt-1">Visits scheduled through the Pipeline will appear here.</p>
                    </div>
                ) : visits.map(visit => (
                    <div key={visit.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:shadow-md transition-shadow">

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-1">
                            <div className="flex gap-4">
                                <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
                                    <User size={24} />
                                </div>
                                <div className="flex flex-col justify-center">
                                    <span className="font-bold text-slate-900 text-lg">{visit.lead_name}</span>
                                    <span className="text-sm text-slate-500">{visit.lead_phone}</span>
                                </div>
                            </div>

                            <div className="flex gap-3 items-center">
                                <MapPin className="text-slate-400" size={20} />
                                <div className="flex flex-col">
                                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Property</span>
                                    <span className="font-medium text-slate-900">{visit.property_name}</span>
                                </div>
                            </div>

                            <div className="flex gap-3 items-center">
                                <Clock className="text-slate-400" size={20} />
                                <div className="flex flex-col">
                                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Date & Time</span>
                                    <span className="font-medium text-slate-900">{new Date(visit.scheduled_at).toLocaleString('en-US', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col justify-center min-w-[200px] border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-6">
                            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Outcome</span>
                            {visit.outcome === 'Pending' ? (
                                <div className="flex gap-2 w-full">
                                    <button onClick={() => updateOutcome(visit.id, 'Completed')} className="flex-1 flex items-center justify-center gap-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 py-2 px-1 rounded-lg text-sm font-bold transition-colors">
                                        <Check size={16} /> Complete
                                    </button>
                                    <button onClick={() => updateOutcome(visit.id, 'Cancelled')} className="flex-1 flex items-center justify-center gap-1.5 bg-red-50 text-red-700 hover:bg-red-100 py-2 rounded-lg text-sm font-bold transition-colors">
                                        <X size={16} /> Cancel
                                    </button>
                                </div>
                            ) : (
                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-bold w-fit \${
                  visit.outcome === 'Completed' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                }`}>
                                    {visit.outcome}
                                </span>
                            )}
                        </div>

                    </div>
                ))}
            </div>
        </div>
    );
};

export default Visits;
