import React, { createContext, useContext, useState, useEffect } from 'react';
import { MOCK_STUDENTS, calculateRisk } from '../data/students';

const StudentContext = createContext();

export const useStudents = () => useContext(StudentContext);

export const StudentProvider = ({ children }) => {
    const [students, setStudents] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchStudents = async () => {
        try {
            const token = localStorage.getItem('srm_token');
            if (!token) return;

            const response = await fetch('http://localhost:5000/api/users/students', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                // Calculate risk for each student fetched
                const studentsWithRisk = data.map(s => ({
                    ...s,
                    riskProfile: calculateRisk(s)
                }));
                setStudents(studentsWithRisk);
            }
        } catch (error) {
            console.error("Failed to fetch students", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchUsers = async () => {
        try {
            const token = localStorage.getItem('srm_token');
            if (!token) return;

            const response = await fetch('http://localhost:5000/api/users/all', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                setUsers(data);
            }
        } catch (error) {
            console.error("Failed to fetch users", error);
        }
    };

    useEffect(() => {
        fetchStudents();
        fetchUsers();
    }, []);

    const addUser = async (newUserData) => {
        try {
            const token = localStorage.getItem('srm_token');
            const response = await fetch('http://localhost:5000/api/users/add', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(newUserData)
            });

            if (response.ok) {
                fetchUsers(); // Refresh the general user list
                if (newUserData.role === 'student') fetchStudents(); // Refresh student list if applicable
                return { success: true };
            }
            const data = await response.json();
            return { success: false, error: data.message };
        } catch (error) {
            console.error(error);
            return { success: false, error: 'Network error' };
        }
    };

    const addStudent = async (newStudentData) => {
        try {
            const token = localStorage.getItem('srm_token');
            const response = await fetch('http://localhost:5000/api/users/create-student', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(newStudentData)
            });

            if (response.ok) {
                fetchStudents(); // Refresh the list from database
                return { success: true };
            }
            const data = await response.json();
            return { success: false, error: data.message };
        } catch (error) {
            console.error(error);
            return { success: false, error: 'Network error' };
        }
    };

    const markAttendance = async (attendanceData) => {
        try {
            const token = localStorage.getItem('srm_token');
            const response = await fetch('http://localhost:5000/api/users/attendance', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ attendance: attendanceData })
            });
            const data = await response.json();
            if (response.ok) {
                fetchStudents(); // Refresh
                return { success: true };
            }
            return { success: false, error: data.message };
        } catch (error) {
            console.error(error);
            return { success: false, error: 'Network error' };
        }
    };

    const batchUpdateStudents = async (updates) => {
        try {
            const token = localStorage.getItem('srm_token');
            const response = await fetch('http://localhost:5000/api/users/batch-update', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ updates })
            });
            const data = await response.json();
            if (response.ok) {
                fetchStudents(); // Refresh
                return { success: true };
            }
            return { success: false, error: data.message };
        } catch (error) {
            console.error(error);
            return { success: false, error: 'Network error' };
        }
    };

    const deleteUser = async (id) => {
        try {
            const token = localStorage.getItem('srm_token');
            const response = await fetch(`http://localhost:5000/api/users/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                fetchUsers();
                fetchStudents();
                return { success: true };
            }
            const data = await response.json();
            return { success: false, error: data.message };
        } catch (error) {
            console.error(error);
            return { success: false, error: 'Network error' };
        }
    };

    const updateUser = async (id, updatedData) => {
        try {
            const token = localStorage.getItem('srm_token');
            const response = await fetch(`http://localhost:5000/api/users/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(updatedData)
            });

            if (response.ok) {
                fetchUsers();
                fetchStudents();
                return { success: true };
            }
            const data = await response.json();
            return { success: false, error: data.message };
        } catch (error) {
            console.error(error);
            return { success: false, error: 'Network error' };
        }
    };

    const sendAlert = async (studentId) => {
        try {
            const token = localStorage.getItem('srm_token');
            const response = await fetch('http://localhost:5000/api/users/alert', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ studentId })
            });

            const data = await response.json();
            if (response.ok) {
                return { success: true, message: data.message };
            }
            return { success: false, error: data.message };
        } catch (error) {
            console.error(error);
            return { success: false, error: 'Network error' };
        }
    };

    return (
        <StudentContext.Provider value={{
            students, users, addStudent, addUser, loading, fetchStudents, fetchUsers,
            markAttendance, batchUpdateStudents, sendAlert,
            deleteUser, updateUser
        }}>
            {children}
        </StudentContext.Provider>
    );
};
