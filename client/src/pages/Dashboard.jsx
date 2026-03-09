import { useState, useEffect } from 'react';
import { Users, TrendingUp, Calendar, CheckCircle, ExternalLink } from 'lucide-react';
import { API_BASE_URL } from '../config';
import { useUser } from '../UserContext';
import { Link } from 'react-router-dom';

const StatCard = ({ title, value, icon: Icon, colorClass }) => (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${colorClass}`}>
            <Icon size={24} />
        </div>
        <div>
            <p className="text-sm font-medium text-slate-500">{title}</p>
            <p className="text-2xl font-bold text-slate-900">{value}</p>
        </div>
    </div >
);

const Dashboard = () => {
    const [stats, setStats] = useState({
        totalLeads: 0,
        bookedLeads: 0,
        upcomingVisits: 0,
        pipeline: {}
    });

    const [loading, setLoading] = useState(true);
    const { user } = useUser();

    useEffect(() => {
        fetch(`${API_BASE_URL}/api/dashboard?role=${user?.role}&agentId=${user?.id}`)
            .then(res => res.json())
            .then(data => {
                if (data.error) {
                    console.error('Dashboard Error:', data.error);
                    setStats(prev => ({ ...prev, pipeline: {}, error: data.error }));
                } else {
                    setStats(data);
                }
                setLoading(false);
            })
            .catch(err => {
                console.error("Dashboard fetch error - DB might be empty or disconnected:", err);
                setStats(prev => ({ ...prev, pipeline: {}, error: err.message }));
                setLoading(false);
            });
    }, []);

    if (loading) return <div className="p-8"><div className="animate-pulse h-8 w-48 bg-slate-200 rounded"></div></div>;

    const pipelineStages = [
        'New Lead', 'Contacted', 'Requirement Collected', 'Property Suggested',
        'Visit Scheduled', 'Visit Completed', 'Booked', 'Lost'
    ];

    return (
        <div className="p-8 max-w-7xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Dashboard</h1>
                <p className="text-slate-500 mt-1">Welcome back. Here is your pipeline overview.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard title="Total Leads" value={stats.totalLeads || 0} icon={Users} colorClass="bg-blue-100 text-blue-600" />
                <StatCard title="Booked Leads" value={stats.bookedLeads || 0} icon={CheckCircle} colorClass="bg-emerald-100 text-emerald-600" />
                <StatCard title="Upcoming Visits" value={stats.upcomingVisits || 0} icon={Calendar} colorClass="bg-purple-100 text-purple-600" />
                <StatCard title="Conversion Rate" value={`${stats.totalLeads ? Math.round((stats.bookedLeads / stats.totalLeads) * 100) : 0}%`} icon={TrendingUp} colorClass="bg-amber-100 text-amber-600" />
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mb-8">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-lg font-bold text-slate-900">Pipeline Breakdown</h2>
                    {stats.error && <span className="text-sm text-red-600 bg-red-50 px-3 py-1 rounded-full font-medium border border-red-200">Error: {stats.error}</span>}
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {pipelineStages.map(stage => (
                        <div key={stage} className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">{stage}</p>
                            <p className="text-3xl font-light text-slate-800">{stats.pipeline[stage] || 0}</p>
                        </div>
                    ))}
                </div>
            </div>

            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl shadow-md p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6">
                <div>
                    <h2 className="text-2xl font-bold mb-2">Public Lead Capture Page</h2>
                    <p className="text-blue-100 max-w-md">Share the new public link with prospects. They will fill out their requirements, and the system will auto-assign them to agents.</p>
                </div>
                <Link to="/lead-capture" target="_blank" className="bg-white text-blue-700 font-bold py-3 px-6 rounded-xl hover:bg-slate-50 transition-colors shadow flex items-center gap-2">
                    Open Capture Form <ExternalLink size={18} />
                </Link>
            </div>

        </div>
    );
};

export default Dashboard;
