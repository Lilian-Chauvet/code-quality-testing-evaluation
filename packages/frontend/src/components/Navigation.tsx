import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { logout } from '../services/api';
import type { AuthUser } from '../types';

interface NavigationProps {
  onLogout: () => void;
}

const Navigation = ({ onLogout }: NavigationProps) => {
  const navigate = useNavigate();

  const user: Partial<AuthUser> = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    logout();
    onLogout();
    navigate('/login');
  };

  const greeting = (() => {
    const hour = new Date().getHours();
    const timeOfDay = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
    const randomEmoji = ['👋', '😊', '🌟', '✨'][Math.floor(Math.random() * 4)];
    return `Good ${timeOfDay}, ${user.firstname || 'User'} ${randomEmoji}`;
  })();

  return (
    <nav
      style={{
        backgroundColor: '#333',
        padding: '10px',
        marginBottom: '20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}
    >
      <div>
        <Link
          to="/users"
          style={{
            color: 'white',
            textDecoration: 'none',
            marginRight: '20px',
          }}
        >
          Users
        </Link>
        <Link
          to="/products"
          style={{
            color: 'white',
            textDecoration: 'none',
          }}
        >
          Products
        </Link>
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <span
          style={{
            color: 'white',
            marginRight: '20px',
          }}
        >
          {greeting}
        </span>
        <button
          onClick={handleLogout}
          style={{
            backgroundColor: '#EA1A0B',
            color: 'white',
            border: 'none',
            padding: '8px 16px',
            cursor: 'pointer',
            borderRadius: '4px',
          }}
        >
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navigation;
