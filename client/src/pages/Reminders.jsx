import { useState, useEffect } from 'react';
import { AlertCircle, Clock, UserCircle, Phone } from 'lucide-react';
import { API_BASE_URL } from '../config';
import { useUser } from '../UserContext';

const Reminders = () => {
    const [reminders, setReminders] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useUser();

    const fetchReminders = () => {
        fetch(`${API_BASE_URL}/api/reminders?role=${user.role}&agentId=${user.id}`)
            .then(res => res.json())
            .then(data => { setReminders(data); setLoading(false); })
            .catch(console.error);
    };

    useEffect(() => { fetchReminders(); }, []);

    if (loading) return <div className="p-8"><div className="animate-pulse h-8 w-48 bg-slate-200 rounded"></div></div>;

    return (
        <div className="p-8 max-w-5xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Follow-up Reminders</h1>
                <p className="text-slate-500 mt-1">Leads that have been inactive for more than 24 hours.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {reminders.length === 0 ? (
                    <div className="col-span-full text-center py-16 bg-emerald-50 rounded-2xl border border-emerald-100">
                        <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                            <AlertCircle size={32} />
                        </div>
                        <h3 className="text-xl font-bold text-emerald-900">All caught up!</h3>
                        <p className="text-emerald-700 mt-2">No leads require follow-up at the moment.</p>
                    </div>
                ) : reminders.map(lead => (
                    <div key={lead.id} className="bg-amber-50 rounded-2xl border border-amber-200 shadow-sm p-6 hover:shadow-md transition-shadow relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-3 bg-amber-100 rounded-bl-2xl">
                            <AlertCircle size={20} className="text-amber-600" />
                        </div>

                        <h3 className="text-lg font-bold text-slate-900 mb-1">{lead.name}</h3>
                        <div className="flex items-center gap-2 text-slate-600 mb-4 text-sm font-medium">
                            <Phone size={14} /> {lead.phone}
                        </div>

                        <div className="flex flex-col gap-2 pt-4 border-t border-amber-200/60">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-slate-500 uppercase">Current Stage</span>
                                <span className="px-2 py-0.5 rounded text-xs font-bold bg-amber-200 text-amber-800">{lead.status}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-slate-500 uppercase">Assigned Agent</span>
                                <div className="flex items-center gap-1.5 text-sm font-medium text-slate-700">
                                    <UserCircle size={14} /> {lead.agent_name || 'Unassigned'}
                                </div>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-slate-500 uppercase">Inactive Since</span>
                                <div className="flex items-center gap-1.5 text-sm font-medium text-red-600">
                                    <Clock size={14} /> {new Date(lead.updated_at).toLocaleDateString()}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Reminders;
