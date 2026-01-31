import React, { useEffect, useState } from 'react';
import api from '../../api';
import { Plus, Trash2, Users, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const ManageClasses = () => {
    const [classes, setClasses] = useState([]);
    const [newClassName, setNewClassName] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchClasses();
    }, []);

    const fetchClasses = async () => {
        try {
            const res = await api.get('/classes');
            setClasses(res.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    const handleAddClass = async (e) => {
        e.preventDefault();
        if (!newClassName.trim()) return;
        try {
            await api.post('/classes', { name: newClassName });
            setNewClassName('');
            fetchClasses();
        } catch (err) {
            alert('Error adding class. Name might already exist.');
        }
    };

    const handleDeleteClass = async (id) => {
        if (!confirm('Are you sure? This will unassign students from this class.')) return;
        try {
            await api.delete(`/classes/${id}`);
            fetchClasses();
        } catch (err) {
            alert('Error deleting class.');
        }
    };

    if (loading) return <div className="p-8 text-center text-gray">Loading Classes...</div>;

    return (
        <div className="container animate-fade-in pb-12">
            <Link to="/dashboard" className="flex items-center gap-2 text-gray mb-4 hover:text-white">
                <ArrowLeft size={18} /> Back to Dashboard
            </Link>

            <div className="glass-panel p-8 mb-8">
                <h1 className="text-3xl font-bold mb-2">Manage Classes</h1>
                <p className="text-gray text-sm">Create and manage student classes for test assignment.</p>
            </div>

            <div className="grid md-grid-cols-2 gap-8">
                {/* Add Class Form */}
                <div className="glass-panel p-6">
                    <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                        <Plus size={20} className="text-primary" /> Add New Class
                    </h2>
                    <form onSubmit={handleAddClass}>
                        <div className="mb-4">
                            <label className="text-sm block mb-1">Class Name</label>
                            <input
                                type="text"
                                className="input-field"
                                placeholder="e.g. Class 10, Batch A"
                                value={newClassName}
                                onChange={(e) => setNewClassName(e.target.value)}
                                required
                            />
                        </div>
                        <button type="submit" className="btn btn-primary w-full">
                            Create Class
                        </button>
                    </form>
                </div>

                {/* Class List */}
                <div className="glass-panel p-6">
                    <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                        <Users size={20} className="text-primary" /> Existing Classes
                    </h2>
                    <div className="flex flex-col gap-3">
                        {classes.length === 0 && <p className="text-gray text-sm">No classes created yet.</p>}
                        {classes.map((cls) => (
                            <div key={cls.id} className="p-4 bg-white/5 rounded-lg border border-white/10 flex justify-between items-center group">
                                <span className="font-medium text-lg">{cls.name}</span>
                                <button
                                    onClick={() => handleDeleteClass(cls.id)}
                                    className="p-2 text-red-400 hover:bg-red-400/10 rounded-lg transition opacity-0 group-hover:opacity-100"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ManageClasses;
