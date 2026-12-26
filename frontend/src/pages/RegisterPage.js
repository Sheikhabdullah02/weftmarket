import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const RegisterPage = () => {
    const [formData, setFormData] = useState({
        full_name: '', email: '', password: '', confirmPassword: ''
    });
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (formData.password !== formData.confirmPassword) {
            toast.error('Passwords do not match!');
            return;
        }
        if (formData.password.length < 8) {
            toast.error('Password must be at least 8 characters.');
            return;
        }
        setLoading(true);
        try {
            await register(formData.full_name, formData.email, formData.password);
            toast.success('Account created successfully! Please sign in.');
            navigate('/login');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Registration failed.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="form-container">
            <h2>Register</h2>
            <p style={{ 
                textAlign: 'center', color: '#888', 
                marginBottom: '30px', fontSize: '13px' 
            }}>
                Join Urban Threads today
            </p>

            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>Full Name</label>
                    <input
                        type="text" name="full_name"
                        placeholder="John Smith"
                        value={formData.full_name}
                        onChange={handleChange} required
                    />
                </div>
                <div className="form-group">
                    <label>Email Address</label>
                    <input
                        type="email" name="email"
                        placeholder="your@email.com"
                        value={formData.email}
                        onChange={handleChange} required
                    />
                </div>
                <div className="form-group">
                    <label>Password</label>
                    <input
                        type="password" name="password"
                        placeholder="Minimum 8 characters"
                        value={formData.password}
                        onChange={handleChange} required
                    />
                </div>
                <div className="form-group">
                    <label>Confirm Password</label>
                    <input
                        type="password" name="confirmPassword"
                        placeholder="Repeat your password"
                        value={formData.confirmPassword}
                        onChange={handleChange} required
                    />
                </div>
                <button
                    type="submit"
                    className="btn-primary"
                    style={{ width: '100%', padding: '14px', marginTop: '8px' }}
                    disabled={loading}
                >
                    {loading ? 'Creating Account...' : 'Create Account'}
                </button>
            </form>

            <p style={{ 
                textAlign: 'center', marginTop: '22px', 
                color: '#666', fontSize: '13px' 
            }}>
                Already have an account?{' '}
                <Link to="/login" style={{ color: '#000', fontWeight: '700' }}>
                    Sign In
                </Link>
            </p>
        </div>
    );
};

export default RegisterPage;