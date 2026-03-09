import { useState } from 'react';
import { API_BASE_URL } from '../config';
import { Home, CheckCircle2 } from 'lucide-react';

const LeadCapture = () => {
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        const formData = new FormData(e.target);

        // Handle multiple select logic if needed, simplify for now
        const amenitiesList = formData.getAll('amenities').join(', ');
        const data = Object.fromEntries(formData.entries());
        data.amenities = amenitiesList;
        data.source = 'Lead Form'; // or 'Website Form'

        try {
            const res = await fetch(`${API_BASE_URL}/api/leads`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            if (res.ok) {
                setSubmitted(true);
            } else {
                const errorData = await res.json();
                alert(`Error: ${errorData.error}`);
            }
        } catch (err) {
            alert('Failed to submit form. Please try again later.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (submitted) {
        return (
            <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50">
                <div className="max-w-md w-full bg-white rounded-2xl shadow-sm border border-slate-200 p-8 text-center">
                    <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle2 size={32} />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900 mb-2">Request Received!</h2>
                    <p className="text-slate-600 mb-6">Thank you for choosing Gharpayy. One of our agents will contact you shortly.</p>
                    <button onClick={() => window.location.reload()} className="text-blue-600 font-medium hover:underline">Submit another request</button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 bg-slate-50 flex justify-center">
            <div className="max-w-2xl w-full bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
                <div className="flex items-center gap-3 mb-8 justify-center">
                    <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-2xl">
                        G
                    </div>
                    <h1 className="text-2xl font-extrabold text-slate-900">Gharpayy Application</h1>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Basic Info */}
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700">Full Name *</label>
                            <input required name="name" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="John Doe" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700">Phone Number *</label>
                            <input required name="phone" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="+91 9876543210" />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-semibold text-slate-700">Email Address *</label>
                            <input required type="email" name="email" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="john@example.com" />
                        </div>

                        {/* Requirements */}
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700">Looking For *</label>
                            <select required name="looking_for" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none">
                                <option value="">Select option...</option>
                                <option value="boys pg">Boys PG</option>
                                <option value="girls pg">Girls PG</option>
                                <option value="coed/coliving">Co-ed / Coliving</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700">Accommodation Type *</label>
                            <select required name="accommodation" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none">
                                <option value="">Select option...</option>
                                <option value="Single Room">Single Room</option>
                                <option value="Double Sharing">Double Sharing</option>
                                <option value="Triple Sharing">Triple Sharing</option>
                                <option value="Entire Flat/Appt">Entire Flat/Appt</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700">No. of Members *</label>
                            <input required type="number" min="1" max="12" defaultValue="1" name="no_of_members" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700">Expected Shift Date *</label>
                            <input required type="date" name="shift_date" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                        </div>

                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-semibold text-slate-700">Office/College/Preferred Area Address</label>
                            <textarea name="office_address" rows="2" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="Enter landmark or general area"></textarea>
                        </div>

                        {/* Amenities */}
                        <div className="space-y-3 md:col-span-2">
                            <label className="text-sm font-semibold text-slate-700">Required Amenities</label>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                {['Good Food', 'Fully Furnished', 'Parking', 'WiFi', 'AC', 'Washing Machine', 'Gym', 'Security'].map(amenity => (
                                    <label key={amenity} className="flex items-center gap-2 cursor-pointer bg-slate-50 p-3 rounded-lg border border-slate-200 hover:bg-blue-50 transition-colors">
                                        <input type="checkbox" name="amenities" value={amenity} className="rounded text-blue-600 focus:ring-blue-500" />
                                        <span className="text-sm text-slate-700 font-medium">{amenity}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="pt-6 border-t border-slate-200">
                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full py-3 px-4 rounded-xl text-white font-bold text-lg flex justify-center items-center transition-colors ${loading ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
                        >
                            {loading ? <span className="animate-pulse">Submitting...</span> : 'Submit Requirements'}
                        </button>
                    </div>
                </form>

            </div>
        </div>
    );
};

export default LeadCapture;
