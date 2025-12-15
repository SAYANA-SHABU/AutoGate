// src/components/ResetPassword.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import './Login.css';

function ResetPassword() {
  const { token } = useParams();
  const [searchParams] = useSearchParams();
  const [userType, setUserType] = useState(searchParams.get('type') || 'student');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isValidToken, setIsValidToken] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  
  const navigate = useNavigate();

  useEffect(() => {
    // Verify token when component mounts
    const verifyToken = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/verify-reset-token/${token}?userType=${userType}`);
        if (response.data.valid) {
          setIsValidToken(true);
          setUserEmail(response.data.email);
        } else {
          setError('Invalid or expired reset link. Please request a new one.');
        }
      } catch (err) {
        setError('Error verifying reset link. Please try again.');
      }
    };

    if (token) {
      verifyToken();
    }
  }, [token, userType]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!newPassword || !confirmPassword) {
      setError('Please fill in all fields');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setIsLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await axios.post(`http://localhost:5000/reset-password/${token}`, {
        newPassword,
        confirmPassword,
        userType
      });
      
      setMessage(response.data.message);
      
      // Redirect to login after 3 seconds
      setTimeout(() => {
        navigate('/');
      }, 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isValidToken && error) {
    return (
      <div className="login-container">
        <div className="login-header">
          <div className="login-icon" style={{ color: '#dc3545' }}>
            <i className="fas fa-exclamation-triangle"></i>
          </div>
          <h1 className="login-title" style={{ color: '#dc3545' }}>Invalid Link</h1>
          <p className="login-subtitle">{error}</p>
        </div>
        
        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <button 
            className="login-submit"
            onClick={() => navigate('/forgot-password')}
          >
            Request New Reset Link
          </button>
          
          <button 
            className="not-registered-btn"
            onClick={() => navigate('/')}
            style={{ marginTop: '10px' }}
          >
            Back to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="login-container">
      <div className="login-header">
        <div className="login-icon">
          <i className="fas fa-lock"></i>
        </div>
        <h1 className="login-title">Reset Password</h1>
        <p className="login-subtitle">Set a new password for {userEmail}</p>
      </div>

      {message && (
        <div className="alert alert-success" style={{ 
          backgroundColor: '#d4edda', 
          color: '#155724', 
          padding: '10px', 
          borderRadius: '4px',
          marginBottom: '15px',
          border: '1px solid #c3e6cb'
        }}>
          {message}
          <p>Redirecting to login page...</p>
        </div>
      )}

      {error && (
        <div className="alert alert-error" style={{ 
          backgroundColor: '#f8d7da', 
          color: '#721c24', 
          padding: '10px', 
          borderRadius: '4px',
          marginBottom: '15px',
          border: '1px solid #f5c6cb'
        }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="input-group">
          <input
            className="login-input"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New Password"
            required
            disabled={isLoading || !!message}
          />
        </div>

        <div className="input-group">
          <input
            className="login-input"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm New Password"
            required
            disabled={isLoading || !!message}
          />
        </div>

        <button 
          className={`login-submit ${isLoading ? 'loading' : ''}`} 
          type="submit"
          disabled={isLoading || !!message}
        >
          {isLoading ? 'Resetting...' : 'Reset Password'}
        </button>
      </form>

      <div style={{ textAlign: 'center', marginTop: '20px' }}>
        <button 
          className="not-registered-btn"
          onClick={() => navigate('/')}
          style={{ 
            backgroundColor: 'transparent', 
            color: '#666',
            textDecoration: 'underline',
            border: 'none',
            cursor: 'pointer'
          }}
        >
          Back to Login
        </button>
      </div>
    </div>
  );
}

export default ResetPassword;