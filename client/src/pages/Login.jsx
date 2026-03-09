import { useState, useEffect } from 'react';
import { useUser } from '../UserContext';
import { API_BASE_URL } from '../config';
import { useNavigate } from 'react-router-dom';

const Login = () => {
    const [agents, setAgents] = useState([]);
    const [loading, setLoading] = useState(true);
    const { login } = useUser();
    const navigate = useNavigate();

    useEffect(() => {
        fetch(`${API_BASE_URL}/api/agents`)
            .then(res => res.json())
            .then(data => {
                setAgents(data);
                setLoading(false);
            })
            .catch(err => {
                console.error('Failed to fetch agents:', err);
                setLoading(false);
            });
    }, []);

    const handleLogin = (agent) => {
        login(agent);
        navigate('/');
    };

    if (loading) return <div className="h-screen w-full flex items-center justify-center bg-slate-50"><div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full"></div></div>;

    return (
        <div className="h-screen w-full flex items-center justify-center bg-slate-50 p-4">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 max-w-sm w-full text-center">
                <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <span className="text-white font-bold text-3xl">G</span>
                </div>
                <h1 className="text-2xl font-bold text-slate-900 mb-2">Welcome Back</h1>
                <p className="text-slate-500 mb-8">Select a role to continue</p>

                <div className="flex flex-col gap-3">
                    {agents.map(agent => (
                        <button
                            key={agent.id}
                            onClick={() => handleLogin(agent)}
                            className="bg-slate-50 hover:bg-slate-100 border border-slate-200 p-4 rounded-xl flex flex-col items-center justify-center transition-colors text-left w-full"
                        >
                            <span className="font-bold text-slate-900 w-full">{agent.name}</span>
                            <span className="text-sm font-medium text-slate-500 uppercase tracking-widest w-full mt-1">
                                {agent.role === 'admin' ? '🔥 Admin' : '👤 Agent'}
                            </span>
                        </button>
                    ))}
                </div>
                {agents.length === 0 && (
                    <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm font-medium">
                        No agents found in database. Make sure you ran the Supabase SQL schema!
                    </div>
                )}
            </div>
        </div>
    );
};

export default Login;
