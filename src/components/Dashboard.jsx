import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));
  const [complaints, setComplaints] = useState([]);
  const [newComplaint, setNewComplaint] = useState({
    title: '',
    description: '',
    assigned_to_role: 'staff',
    assigned_to_dept: user?.department || 'CSE'
  });
  const navigate = useNavigate();

  const [staffMembers, setStaffMembers] = useState([]);
  const [selectedDept, setSelectedDept] = useState('CSE');

  useEffect(() => {
    if (!user) {
      navigate('/login');
    } else {
      fetchComplaints();
    }
  }, [user]);

  useEffect(() => {
    if (user?.role === 'student' && newComplaint.assigned_to_role === 'staff') {
      fetchStaffByDept(selectedDept);
    }
  }, [user, newComplaint.assigned_to_role, selectedDept]);

  const fetchComplaints = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/complaints', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setComplaints(response.data);
    } catch (err) {
      console.error('Failed to fetch complaints');
    }
  };

  const fetchStaffByDept = async (dept) => {
    try {
      const response = await axios.get(`http://localhost:5000/api/auth/staff/${dept}`);
      setStaffMembers(response.data);
      if (response.data.length > 0) {
        setNewComplaint(prev => ({ ...prev, assigned_to_user_id: response.data[0].id, assigned_to_dept: dept }));
      } else {
        setNewComplaint(prev => ({ ...prev, assigned_to_user_id: null, assigned_to_dept: dept }));
      }
    } catch (err) {
      console.error('Failed to fetch staff');
    }
  };

  const handleRaiseComplaint = async (e) => {
    e.preventDefault();
    let complaintData = { ...newComplaint };
    
    // Logic for assigning based on role
    if (user.role === 'staff') {
      complaintData.assigned_to_role = 'hod';
      complaintData.assigned_to_dept = user.department;
    } else if (user.role === 'hod') {
      complaintData.assigned_to_role = 'principal';
    } else if (user.role === 'student') {
        if (complaintData.assigned_to_role === 'hod') {
            complaintData.assigned_to_dept = user.department;
        }
        // if assigned to staff, assigned_to_user_id is already set by the form
    }

    try {
      await axios.post('http://localhost:5000/api/complaints', complaintData, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setNewComplaint({ ...newComplaint, title: '', description: '' });
      fetchComplaints();
    } catch (err) {
      alert('Failed to raise complaint');
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await axios.patch(`http://localhost:5000/api/complaints/${id}/status`, { status }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      fetchComplaints();
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (!user) return null;

  return (
    <div className="container">
      <header style={{ marginBottom: '2rem' }}>
        <h1>Dashboard</h1>
        <p>Welcome, <strong>{user.name}</strong>. Here you can manage your complaints.</p>
      </header>
        {/* Raise Complaint Section (Available to Student, Staff, HOD) */}
        {(user.role === 'student' || user.role === 'staff' || user.role === 'hod') && (
          <div className="card">
            <h3>Raise a Complaint</h3>
            <form onSubmit={handleRaiseComplaint}>
              <label>Title</label>
              <input type="text" value={newComplaint.title} onChange={(e) => setNewComplaint({ ...newComplaint, title: e.target.value })} required />
              <label>Description</label>
              <textarea value={newComplaint.description} onChange={(e) => setNewComplaint({ ...newComplaint, description: e.target.value })} required />
              
              {user.role === 'student' && (
                <>
                  <label>Assign To</label>
                  <select value={newComplaint.assigned_to_role} onChange={(e) => setNewComplaint({ ...newComplaint, assigned_to_role: e.target.value })}>
                    <option value="staff">Staff</option>
                    <option value="hod">HOD</option>
                  </select>

                  {newComplaint.assigned_to_role === 'staff' && (
                    <>
                      <label>Select Department</label>
                      <select value={selectedDept} onChange={(e) => setSelectedDept(e.target.value)}>
                        <option value="CSE">CSE</option>
                        <option value="CCE">CCE</option>
                        <option value="AIML">AIML</option>
                        <option value="Mech">Mech</option>
                        <option value="Civil">Civil</option>
                      </select>

                      <label>Select Staff</label>
                      <select value={newComplaint.assigned_to_user_id || ''} onChange={(e) => setNewComplaint({ ...newComplaint, assigned_to_user_id: e.target.value })}>
                        <option value="">-- Select Staff --</option>
                        {staffMembers.map(staff => (
                          <option key={staff.id} value={staff.id}>{staff.name}</option>
                        ))}
                      </select>
                    </>
                  )}
                </>
              )}

              {user.role === 'staff' && (
                <p>Note: Your complaint will be assigned to your Department HOD.</p>
              )}

              {user.role === 'hod' && (
                <p>Note: Your complaint will be assigned to the Principal.</p>
              )}

              <button type="submit">Submit Complaint</button>
            </form>
          </div>
        )}

        {/* Complaints List Section */}
        <div className="card">
          <h3>Complaints</h3>
          {complaints.length === 0 ? <p>No complaints found.</p> : (
            complaints.map(c => (
              <div key={c.id} className="complaint-item" onClick={() => c.status === 'Not Viewed' && (user.role !== 'student' && c.created_by !== user.id) && updateStatus(c.id, 'Opened')}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong>{c.title}</strong>
                  <span className={`status-badge ${c.status.toLowerCase().replace(' ', '-')}`}>{c.status}</span>
                </div>
                <p>{c.description}</p>
                <small>By: {c.creator_name || 'You'} | Raised on: {new Date(c.created_at).toLocaleString()}</small>
                
                {/* Status Update Buttons for Assigned Roles */}
                {(user.role === 'staff' || user.role === 'hod' || user.role === 'principal') && c.created_by !== user.id && (
                  <div style={{ marginTop: '1rem' }}>
                    <button onClick={(e) => { e.stopPropagation(); updateStatus(c.id, 'Processing'); }} style={{ fontSize: '0.8rem', marginRight: '0.5rem', background: '#f39c12' }}>Processing</button>
                    <button onClick={(e) => { e.stopPropagation(); updateStatus(c.id, 'Solved'); }} style={{ fontSize: '0.8rem', background: '#2ecc71' }}>Solved</button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* HOD Management Section (Available to Principal/Admin) */}
        {(user.role === 'principal' || user.role === 'admin') && (
          <div className="card">
            <h3>Manage HODs</h3>
            <p>Create and assign HODs to specific departments. Only one HOD can exist per department.</p>
            <form onSubmit={async (e) => {
              e.preventDefault();
              const formData = new FormData(e.target);
              const data = Object.fromEntries(formData);
              try {
                await axios.post('http://localhost:5000/api/auth/create-hod', data, {
                  headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
                });
                alert('HOD created successfully');
                e.target.reset();
              } catch (err) {
                alert(err.response?.data?.error || 'Failed to create HOD');
              }
            }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                <div>
                  <label>Name</label>
                  <input type="text" name="name" required />
                </div>
                <div>
                  <label>Roll Number (HOD ID)</label>
                  <input type="text" name="roll_number" required />
                </div>
                <div>
                  <label>Password</label>
                  <input type="password" name="password" required />
                </div>
                <div>
                  <label>Department</label>
                  <select name="department" required>
                    <option value="CSE">CSE</option>
                    <option value="CCE">CCE</option>
                    <option value="AIML">AIML</option>
                    <option value="Mech">Mech</option>
                    <option value="Civil">Civil</option>
                  </select>
                </div>
              </div>
              <button type="submit">Create HOD</button>
            </form>
          </div>
        )}
    </div>
  );
};

export default Dashboard;
