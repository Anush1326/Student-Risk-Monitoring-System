import React, { useState, useEffect } from 'react';
import { Plus, Trash2, UserPlus, Edit2, Check, X } from 'lucide-react';

const SubjectsManager = () => {
    const [subjects, setSubjects] = useState([]);
    const [newSubject, setNewSubject] = useState({ name: '', code: '', department: '', year: '', semester: 1, credits: 3 });
    const [editingId, setEditingId] = useState(null);
    const [editForm, setEditForm] = useState({});
    const [loading, setLoading] = useState(true);

    const [facultyList, setFacultyList] = useState([]);

    useEffect(() => {
        fetchSubjects();
        fetchFaculty();
    }, []);

    const fetchFaculty = async () => {
        try {
            const token = localStorage.getItem('srm_token');
            const res = await fetch('http://localhost:5000/api/users/all?role=faculty', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (Array.isArray(data)) setFacultyList(data);
        } catch (err) {
            console.error('Error fetching faculty:', err);
        }
    };

    const fetchSubjects = async () => {
        try {
            const token = localStorage.getItem('srm_token');
            const res = await fetch('http://localhost:5000/api/subjects', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) setSubjects(data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('srm_token');
            const res = await fetch('http://localhost:5000/api/subjects', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(newSubject)
            });
            const data = await res.json();
            if (data.success) {
                setSubjects([...subjects, data.data]);
                setNewSubject({ name: '', code: '', department: '', year: '', semester: 1, credits: 3 });
            } else {
                alert(data.message);
            }
        } catch (err) {
            alert('Failed to create subject');
        }
    };

    const handleEditStart = (sub) => {
        setEditingId(sub.id);
        setEditForm({ ...sub });
    };

    const handleUpdate = async (id) => {
        try {
            const token = localStorage.getItem('srm_token');
            const res = await fetch(`http://localhost:5000/api/subjects/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(editForm)
            });
            const data = await res.json();
            if (data.success) {
                setSubjects(subjects.map(s => s.id === id ? data.data : s));
                setEditingId(null);
            } else {
                alert(data.message);
            }
        } catch (err) {
            alert('Failed to update subject');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this subject?')) return;
        try {
            const token = localStorage.getItem('srm_token');
            const res = await fetch(`http://localhost:5000/api/subjects/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) {
                setSubjects(subjects.filter(s => s.id !== id));
            }
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="space-y-6">
            {/* Create Form */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-bold mb-4 text-gray-900 dark:text-white">Add New Subject</h3>
                <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                    <div className="md:col-span-3">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Subject Name</label>
                        <input required value={newSubject.name} onChange={e => setNewSubject({ ...newSubject, name: e.target.value })} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white" placeholder="e.g. Data Structures" />
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Code</label>
                        <input required value={newSubject.code} onChange={e => setNewSubject({ ...newSubject, code: e.target.value })} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white" placeholder="CS101" />
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Dept</label>
                        <select required value={newSubject.department} onChange={e => setNewSubject({ ...newSubject, department: e.target.value })} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                            <option value="" disabled>Select Dept</option>
                            <option>CSE</option>
                            <option>ECE</option>
                            <option>MECH</option>
                            <option>CIVIL</option>
                        </select>
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Year</label>
                        <select required value={newSubject.year} onChange={e => setNewSubject({ ...newSubject, year: e.target.value })} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                            <option value="" disabled>Select Year</option>
                            <option>Year 1</option>
                            <option>Year 2</option>
                            <option>Year 3</option>
                            <option>Year 4</option>
                        </select>
                    </div>
                    <div className="md:col-span-1">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Sem</label>
                        <input type="number" required min="1" max="8" value={newSubject.semester} onChange={e => setNewSubject({ ...newSubject, semester: parseInt(e.target.value) })} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                    </div>
                    <div className="md:col-span-1">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Credits</label>
                        <input type="number" required min="1" max="10" value={newSubject.credits} onChange={e => setNewSubject({ ...newSubject, credits: parseInt(e.target.value) })} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                    </div>
                    <div className="md:col-span-3">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Faculty (Optional)</label>
                        <select value={newSubject.facultyId || ''} onChange={e => setNewSubject({ ...newSubject, facultyId: e.target.value })} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                            <option value="">None</option>
                            {facultyList.map(f => (
                                <option key={f.id} value={f.id}>{f.name} ({f.department || 'General'})</option>
                            ))}
                        </select>
                    </div>
                    <div className="md:col-span-1">
                        <button type="submit" className="w-full flex items-center justify-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
                            <Plus size={18} />
                        </button>
                    </div>
                </form>
            </div>

            {/* List */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 dark:bg-gray-900/50 text-xs uppercase text-gray-500 font-semibold">
                        <tr>
                            <th className="px-6 py-4">Code</th>
                            <th className="px-6 py-4">Name</th>
                            <th className="px-6 py-4">Department</th>
                            <th className="px-6 py-4">Year</th>
                            <th className="px-6 py-4">Sem</th>
                            <th className="px-6 py-4">Credits</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                        {subjects.map(sub => (
                            <tr key={sub.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                {editingId === sub.id ? (
                                    <>
                                        <td className="px-6 py-2"><input className="w-full p-1 border rounded dark:bg-gray-700" value={editForm.code} onChange={e => setEditForm({ ...editForm, code: e.target.value })} /></td>
                                        <td className="px-6 py-2"><input className="w-full p-1 border rounded dark:bg-gray-700" value={editForm.name} onChange={e => setEditForm({ ...editForm, name: e.target.value })} /></td>
                                        <td className="px-6 py-2">
                                            <select className="w-full p-1 border rounded dark:bg-gray-700" value={editForm.department} onChange={e => setEditForm({ ...editForm, department: e.target.value })}>
                                                <option>CSE</option><option>ECE</option><option>MECH</option><option>CIVIL</option>
                                            </select>
                                        </td>
                                        <td className="px-6 py-2">
                                            <select className="w-full p-1 border rounded dark:bg-gray-700" value={editForm.year} onChange={e => setEditForm({ ...editForm, year: e.target.value })}>
                                                <option>Year 1</option><option>Year 2</option><option>Year 3</option><option>Year 4</option>
                                            </select>
                                        </td>
                                        <td className="px-6 py-2"><input type="number" className="w-full p-1 border rounded dark:bg-gray-700" value={editForm.semester} onChange={e => setEditForm({ ...editForm, semester: parseInt(e.target.value) })} /></td>
                                        <td className="px-6 py-2"><input type="number" className="w-full p-1 border rounded dark:bg-gray-700" value={editForm.credits} onChange={e => setEditForm({ ...editForm, credits: parseInt(e.target.value) })} /></td>
                                        <td className="px-6 py-2 text-right">
                                            <button onClick={() => handleUpdate(sub.id)} className="text-green-500 hover:text-green-700 mx-1"><Check size={18} /></button>
                                            <button onClick={() => setEditingId(null)} className="text-red-500 hover:text-red-700 mx-1"><X size={18} /></button>
                                        </td>
                                    </>
                                ) : (
                                    <>
                                        <td className="px-6 py-4 text-gray-900 dark:text-white font-medium">{sub.code}</td>
                                        <td className="px-6 py-4 text-gray-500 dark:text-gray-400">{sub.name}</td>
                                        <td className="px-6 py-4 text-gray-500 dark:text-gray-400">{sub.department}</td>
                                        <td className="px-6 py-4 text-gray-500 dark:text-gray-400">{sub.year}</td>
                                        <td className="px-6 py-4 text-gray-500 dark:text-gray-400">{sub.semester}</td>
                                        <td className="px-6 py-4 text-gray-500 dark:text-gray-400">{sub.credits}</td>
                                        <td className="px-6 py-4 text-right">
                                            <button onClick={() => handleEditStart(sub)} className="text-gray-400 hover:text-indigo-600 mx-2"><Edit2 size={18} /></button>
                                            <button onClick={() => handleDelete(sub.id)} className="text-gray-400 hover:text-red-500 mx-2"><Trash2 size={18} /></button>
                                        </td>
                                    </>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default SubjectsManager;
