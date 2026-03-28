import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    roll_number: '',
    password: '',
    department: 'CSE',
    role: 'student'
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/auth/register', formData);
      navigate('/login');
    } catch (err) {
      setError('Registration failed. Roll number might already exist.');
    }
  };

  return (
    <div className="container" style={{ maxWidth: '500px' }}>
      <div className="card">
        <h2>Register</h2>
        {error && <p style={{ color: 'red' }}>{error}</p>}
        <form onSubmit={handleRegister}>
          <label>Name</label>
          <input type="text" name="name" onChange={handleChange} required />
          <label>Roll Number</label>
          <input type="text" name="roll_number" onChange={handleChange} required />
          <label>Password</label>
          <input type="password" name="password" onChange={handleChange} required />
          <label>Department</label>
          <select name="department" onChange={handleChange}>
            <option value="CSE">CSE</option>
            <option value="CCE">CCE</option>
            <option value="AIML">AIML</option>
            <option value="Mech">Mech</option>
            <option value="Civil">Civil</option>
          </select>
          <label>Role</label>
          <select name="role" onChange={handleChange}>
            <option value="student">Student</option>
            <option value="staff">Staff</option>
          </select>
          <button type="submit" style={{ width: '100%' }}>Register</button>
        </form>
      </div>
    </div>
  );
};

export default Register;
