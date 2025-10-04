import React, { useState } from "react";
import EnhancedRegistrationForm from "./components/EnhancedRegistrationForm";
import LoginForm from "./components/LoginForm";
import "./App.css";

function App() {
  const [currentView, setCurrentView] = useState('login'); // Start with login page
  const [currentUser, setCurrentUser] = useState(null);

  // Local storage for registered users (will persist until browser reload)
  const [registeredUsers, setRegisteredUsers] = useState([]);

  const handleLoginSuccess = (loginData) => {
    const { emailOrUsername, password } = loginData;
    
    // Check if there are any registered users
    if (registeredUsers.length === 0) {
      return { success: false, message: "User not found. Please register first." };
    }
    
    const user = registeredUsers.find(u => 
      u.email === emailOrUsername || 
      u.fullName.toLowerCase() === emailOrUsername.toLowerCase()
    );
    
    if (user) {
      // Check password
      if (user.password === password) {
        setCurrentUser(user);
        setCurrentView('dashboard');
        return { success: true, message: "Login berhasil!", user };
      } else {
        return { success: false, message: "Invalid password. Please try again." };
      }
    }
    
    return { success: false, message: "User not found. Please register first." };
  };

  const handleRegistrationSuccess = (userData) => {
    const newUser = {
      id: registeredUsers.length + 1,
      ...userData,
      registeredAt: new Date().toLocaleDateString()
    };
    
    setRegisteredUsers(prev => [...prev, newUser]);
    // Show success page first, then redirect to login
    setCurrentUser(newUser);
    setCurrentView('registration-success');
    
    return { success: true, message: "Registration successful! Please login with your credentials.", user: newUser };
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentView('login');
  };

  return (
    <div className="App">

      
      {currentView === 'login' && (
        <LoginForm 
          onLoginSuccess={handleLoginSuccess}
          registeredUsers={registeredUsers}
          onNavigateToRegister={() => setCurrentView('register')}
        />
      )}
      
      {currentView === 'register' && (
        <EnhancedRegistrationForm 
          onRegistrationSuccess={handleRegistrationSuccess}
          onNavigateToLogin={() => setCurrentView('login')}
        />
      )}
      
      {currentView === 'registration-success' && currentUser && (
        <RegistrationSuccessPage 
          user={currentUser}
          onGoToLogin={() => setCurrentView('login')}
          registeredUsersCount={registeredUsers.length}
        />
      )}
      
      {currentView === 'dashboard' && currentUser && (
        <Dashboard 
          user={currentUser}
          onLogout={handleLogout}
        />
      )}
    </div>
  );
}

function Dashboard({ user, onLogout }) {
  // Function to format date to readable format
  const formatDate = (dateString) => {
    if (!dateString) return dateString;
    
    const date = new Date(dateString);
    const options = { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    };
    
    return date.toLocaleDateString('en-US', options);
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: '#f5f7fa',
      padding: '2rem'
    }}>
      <div style={{
        maxWidth: '600px',
        margin: '0 auto',
        background: 'white',
        borderRadius: '16px',
        padding: '2.5rem',
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)'
      }}>
        <h1 style={{ textAlign: 'center', color: '#333', marginBottom: '2rem' }}>
          🎉 Welcome to Dashboard
        </h1>
        
        <div style={{
          maxWidth: '400px',
          margin: '0 auto 2rem',
        }}>
          <div style={{
            background: 'linear-gradient(135deg, #f8f9fa, #e9ecef)',
            padding: '2rem',
            borderRadius: '16px',
            color: '#495057',
            border: '1px solid #dee2e6'
          }}>
            <h3 style={{ color: '#495057', marginBottom: '1.5rem', textAlign: 'center', fontWeight: '600' }}>
              👤 Personal Information
            </h3>
            <div style={{ lineHeight: '1.8' }}>
              <p><strong>User ID:</strong> #{user.id}</p>
              <p><strong>Name:</strong> {user.fullName}</p>
              <p><strong>Email:</strong> {user.email}</p>
              <p><strong>Phone:</strong> {user.phone}</p>
              <p><strong>Date of Birth:</strong> {formatDate(user.dateOfBirth)}</p>
              <p><strong>Gender:</strong> {user.gender}</p>
            </div>
          </div>
        </div>

        <div style={{ 
          textAlign: 'center',
          display: 'flex',
          gap: '1rem',
          justifyContent: 'center'
        }}>
          <button
            onClick={() => alert('Edit profile feature coming soon!')}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 10px 25px rgba(102, 126, 234, 0.3)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = 'none';
            }}
            style={{
              padding: '0.75rem 1.5rem',
              background: 'linear-gradient(135deg, #667eea, #764ba2)',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              cursor: 'pointer',
              fontWeight: '500',
              transition: 'all 0.2s ease'
            }}
          >
            ✏️ Edit Profile
          </button>
          
          <button
            onClick={onLogout}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 10px 25px rgba(231, 76, 60, 0.3)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = 'none';
            }}
            style={{
              padding: '0.75rem 1.5rem',
              background: 'linear-gradient(135deg, #e74c3c, #c0392b)',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              cursor: 'pointer',
              fontWeight: '500',
              transition: 'all 0.2s ease'
            }}
          >
            🚪 Logout
          </button>
        </div>
      </div>
    </div>
  );
}

function RegistrationSuccessPage({ user, onGoToLogin, registeredUsersCount }) {
  return (
    <div style={{
      minHeight: '100vh',
      background: '#f5f5f5',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem'
    }}>
      <div style={{
        maxWidth: '500px',
        background: 'white',
        borderRadius: '16px',
        padding: '2rem',
        textAlign: 'center',
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)'
      }}>
        {/* Success Icon */}
        <div style={{
          width: '80px',
          height: '80px',
          background: 'linear-gradient(135deg, #4CAF50, #45a049)',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 1.5rem',
          fontSize: '2rem'
        }}>
          🎉
        </div>

        {/* Success Title */}
        <h1 style={{
          color: '#2c3e50',
          fontSize: '1.8rem',
          marginBottom: '1rem',
          fontWeight: '600'
        }}>
          Registration Successful!
        </h1>

        {/* Success Message */}
        <p style={{
          color: '#7f8c8d',
          fontSize: '1.1rem',
          marginBottom: '1.5rem',
          lineHeight: '1.5'
        }}>
          Thank you for registering. Your account has been created and saved locally.
        </p>

        {/* Login Info Box */}
        <div style={{
          background: 'linear-gradient(135deg, #e8f5e8, #d4edda)',
          padding: '1.5rem',
          borderRadius: '12px',
          marginBottom: '1.5rem',
          border: '1px solid #c3e6cb'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            marginBottom: '1rem',
            color: '#155724',
            fontSize: '1rem',
            fontWeight: '500'
          }}>
            ✅ You can now login with:
          </div>
          <div style={{ textAlign: 'left', color: '#155724' }}>
            <p style={{ margin: '0.5rem 0' }}>
              <strong>Email:</strong> {user.email}
            </p>
            <p style={{ margin: '0.5rem 0' }}>
              <strong>Password:</strong> The password you just created
            </p>
          </div>
        </div>

        {/* Registration Counter */}
        {/* <p style={{
          color: '#6c757d',
          fontSize: '0.9rem',
          marginBottom: '1.5rem'
        }}>
          Total registrations saved: {registeredUsersCount}
        </p> */}

        {/* Action Button */}
        <div style={{
          textAlign: 'center'
        }}>
          <button
            onClick={onGoToLogin}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 10px 25px rgba(102, 126, 234, 0.3)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = 'none';
            }}
            style={{
              padding: '0.75rem 2rem',
              background: 'linear-gradient(135deg, #667eea, #764ba2)',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '500',
              fontSize: '1rem',
              transition: 'all 0.2s ease'
            }}
          >
            Go to Login
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
