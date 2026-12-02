import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { loginUser } from '../services/api';

const Login = ({ onLogin }) => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await loginUser(username, password)
        onLogin();
      navigate('/products')
    } catch (err) {
      setError(err.error || 'An error occurred')
    }
  }

  return (
    <div className="max-w-[400px] mx-auto p-5 shadow-md rounded-lg">
      <h2 className="text-center mb-5">Login</h2>

      {error && (
      <div className="text-red-600 mb-2.5 p-2.5 bg-red-50 rounded">
        {error}
      </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-[15px]">
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={e => setUsername(e.target.value)}
          className="p-2 rounded border border-gray-300"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          className="p-2 rounded border border-gray-300"
        />
        <button
          type="submit"
          className="p-2.5 bg-green-500 text-white border-0 rounded cursor-pointer"
        >
          Login
        </button>
      </form>
      <p className="text-center mt-5">
        Don`&apos;`t have an account? <Link to="/register">Register</Link>
      </p>
    </div>
  );
};

export default Login;
