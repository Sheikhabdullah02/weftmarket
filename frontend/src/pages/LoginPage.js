import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const LoginPage = () => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const user = await login(formData.email, formData.password);
            toast.success(`Welcome back, ${user.full_name}! 👋`);
            navigate(user.role === 'admin' ? '/admin' : '/');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="form-container">
            <h2>Sign In</h2>
            <p style={{ 
                textAlign: 'center', color: '#888', 
                marginBottom: '30px', fontSize: '13px' 
            }}>
                Welcome back to Urban Threads
            </p>

            <form onSubmit={handleSubmit}>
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
                        placeholder="Enter your password"
                        value={formData.password}
                        onChange={handleChange} required
                    />
                </div>
                <button
                    type="submit"
                    className="btn-primary"
                    style={{ width: '100%', padding: '14px', marginTop: '8px' }}
                    disabled={loading}
                >
                    {loading ? 'Signing In...' : 'Sign In'}
                </button>
            </form>

            <p style={{ 
                textAlign: 'center', marginTop: '22px', 
                color: '#666', fontSize: '13px' 
            }}>
                Don't have an account?{' '}
                <Link to="/register" style={{ color: '#000', fontWeight: '700' }}>
                    Create Account
                </Link>
            </p>
        </div>
    );
};

export default LoginPage;