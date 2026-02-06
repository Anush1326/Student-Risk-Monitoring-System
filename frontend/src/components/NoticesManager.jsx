import React, { useState, useEffect } from 'react';
import { Send, AlertTriangle } from 'lucide-react';

const NoticesManager = () => {
    const [notices, setNotices] = useState([]);
    const [newNotice, setNewNotice] = useState({ title: '', content: '', targetRole: 'all' });

    useEffect(() => {
        fetchNotices();
    }, []);

    const fetchNotices = async () => {
        try {
            const token = localStorage.getItem('srm_token');
            const res = await fetch('http://localhost:5000/api/notices', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) setNotices(data.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handlePost = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('srm_token');
            const res = await fetch('http://localhost:5000/api/notices', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(newNotice)
            });
            const data = await res.json();
            if (data.success) {
                setNotices([data.data, ...notices]);
                setNewNotice({ title: '', content: '', targetRole: 'all' });
            } else {
                alert(data.message);
            }
        } catch (err) {
            alert('Failed to post notice');
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Post Form */}
            <div className="lg:col-span-1">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 sticky top-6">
                    <h3 className="text-lg font-bold mb-4 text-gray-900 dark:text-white flex items-center">
                        <Send size={20} className="mr-2 text-indigo-600" /> Post New Notice
                    </h3>
                    <form onSubmit={handlePost} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title</label>
                            <input required value={newNotice.title} onChange={e => setNewNotice({ ...newNotice, title: e.target.value })} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Target Audience</label>
                            <select value={newNotice.targetRole} onChange={e => setNewNotice({ ...newNotice, targetRole: e.target.value })} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                                <option value="all">All Users</option>
                                <option value="student">Students Only</option>
                                <option value="faculty">Faculty Only</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Content</label>
                            <textarea required rows={4} value={newNotice.content} onChange={e => setNewNotice({ ...newNotice, content: e.target.value })} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                        </div>
                        <button type="submit" className="w-full py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-bold transition-colors">
                            Post Notice
                        </button>
                    </form>
                </div>
            </div>

            {/* List */}
            <div className="lg:col-span-2 space-y-4">
                {notices.map(notice => (
                    <div key={notice.id} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
                        <div className="flex justify-between items-start mb-2">
                            <h4 className="text-lg font-bold text-gray-900 dark:text-white">{notice.title}</h4>
                            <span className="px-2 py-1 text-xs font-semibold bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded uppercase">
                                {notice.targetRole}
                            </span>
                        </div>
                        <p className="text-gray-600 dark:text-gray-300 whitespace-pre-wrap">{notice.content}</p>
                        <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700 text-xs text-gray-500">
                            Posted on {new Date(notice.createdAt).toLocaleDateString()}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default NoticesManager;
