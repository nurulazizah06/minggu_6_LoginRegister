import React, { useState, useEffect } from "react";
import styles from "./LoginForm.module.css";

const LoginForm = ({ onLoginSuccess, registeredUsers, onNavigateToRegister }) => {
  // Form state
  const [formData, setFormData] = useState({
    emailOrUsername: "",
    password: "",
    rememberMe: false,
  });

  // UI state
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loginStatus, setLoginStatus] = useState(null); // 'success', 'error', null
  const [loginMessage, setLoginMessage] = useState("");
  
  // Security state
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [countdown, setCountdown] = useState(0);

  // Countdown timer for lockout
  useEffect(() => {
    let interval = null;
    if (isLocked && countdown > 0) {
      interval = setInterval(() => {
        setCountdown(countdown - 1);
      }, 1000);
    } else if (countdown === 0 && isLocked) {
      setIsLocked(false);
      setLoginAttempts(0);
      setLoginStatus(null);
      setLoginMessage("");
    }
    return () => clearInterval(interval);
  }, [countdown, isLocked]);

  // Auto-hide error messages after 10 seconds
  useEffect(() => {
    let timeout = null;
    if (loginStatus === 'error' && loginMessage && !isLocked) {
      timeout = setTimeout(() => {
        setLoginStatus(null);
        setLoginMessage("");
      }, 10000); // 10 seconds
    }
    return () => {
      if (timeout) clearTimeout(timeout);
    };
  }, [loginStatus, loginMessage, isLocked]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    const newValue = type === "checkbox" ? checked : value;

    setFormData(prev => ({
      ...prev,
      [name]: newValue
    }));

    // Real-time validation for touched fields
    if (touched[name]) {
      const fieldError = validateField(name, newValue);
      setErrors(prev => ({
        ...prev,
        [name]: fieldError
      }));
    }

    // Clear login status when user starts typing
    if (loginStatus) {
      setLoginStatus(null);
      setLoginMessage("");
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    const fieldError = validateField(name, value);
    setErrors(prev => ({ ...prev, [name]: fieldError }));
  };

  const validateField = (name, value) => {
    switch (name) {
      case "emailOrUsername":
        if (!value.trim()) return "Email or username is required";
        
        // Check if it's email format
        if (value.includes("@")) {
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
            return "Please enter a valid email address";
          }
        } else {
          // Username validation
          if (value.length < 3) return "Username must be at least 3 characters";
          if (!/^[a-zA-Z0-9_]+$/.test(value)) {
            return "Username can only contain letters, numbers, and underscores";
          }
        }
        return "";
        
      case "password":
        if (!value) return "Password is required";
        if (value.length < 6) return "Password must be at least 6 characters";
        return "";
        
      default:
        return "";
    }
  };



  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const simulateLogin = async (credentials) => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Prepare login data with both email/username and password
    const loginData = {
      emailOrUsername: credentials.emailOrUsername,
      password: credentials.password
    };
    
    // Use the authentication logic from App.js
    if (onLoginSuccess) {
      return onLoginSuccess(loginData);
    }
    
    return { success: false, message: "Authentication failed." };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Check if account is locked
    if (isLocked) {
      setLoginMessage(`Account temporarily locked. Please wait ${countdown} seconds.`);
      setLoginStatus("error");
      return;
    }

    // Validate all fields
    const validationErrors = {};
    Object.keys(formData).forEach(key => {
      if (key !== "rememberMe") {
        const error = validateField(key, formData[key]);
        if (error) validationErrors[key] = error;
      }
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setTouched({ emailOrUsername: true, password: true });
      return;
    }

    // Start loading state
    setIsLoading(true);
    setLoginStatus(null);
    setErrors({});

    try {
      const result = await simulateLogin(formData);
      
      if (result.success) {
        setLoginStatus("success");
        setLoginMessage(result.message);
        setLoginAttempts(0);
        
        // Reset form after successful login
        setTimeout(() => {
          setFormData({
            emailOrUsername: "",
            password: "",
            rememberMe: false
          });
          setTouched({});
        }, 2000);
      } else {
        // Handle failed login
        const newAttempts = loginAttempts + 1;
        setLoginAttempts(newAttempts);
        
        if (newAttempts >= 3) {
          // Lock account after 3 failed attempts
          setIsLocked(true);
          setCountdown(30); // 30 second lockout
          setLoginStatus("error");
          setLoginMessage("Too many failed attempts. Account locked for 30 seconds.");
        } else {
          setLoginStatus("error");
          setLoginMessage(`${result.message} (${3 - newAttempts} attempts remaining)`);
        }
      }
    } catch (error) {
      setLoginStatus("error");
      setLoginMessage("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };



  return (
    <div className={styles.container}>
      <div className={styles.form}>
        <div className={styles.header}>
          <h1 className={styles.title}>🔐 Welcome Back</h1>
          <p className={styles.subtitle}>Login to your account</p>
        </div>

        {/* Login Status Message */}
        {loginStatus && (
          <div className={`${styles.statusMessage} ${styles[loginStatus]}`}>
            <div className={styles.statusIcon}>
              {loginStatus === "success" ? "✅" : "❌"}
            </div>
            <span>{loginMessage}</span>
          </div>
        )}

        {/* Security Warning */}
        {loginAttempts > 0 && !isLocked && (
          <div className={styles.warningMessage}>
            ⚠️ {loginAttempts} failed attempt{loginAttempts > 1 ? 's' : ''}. 
            Account will be locked after 3 attempts.
          </div>
        )}

        <form onSubmit={handleSubmit}>
        {/* Email/Username Field */}
        <div className={styles.formGroup}>
          <label className={styles.label}>
            📧 Email or Username *
          </label>
          <input
            type="text"
            name="emailOrUsername"
            value={formData.emailOrUsername}
            onChange={handleInputChange}
            onBlur={handleBlur}
            className={`${styles.input} ${errors.emailOrUsername ? styles.error : ""}`}
            placeholder="Enter your email or username"
            disabled={isLoading || isLocked}
          />
          {errors.emailOrUsername && (
            <span className={styles.errorMsgLeft}>{errors.emailOrUsername}</span>
          )}
        </div>

        {/* Password Field */}
        <div className={styles.formGroup}>
          <label className={styles.label}>
            🔒 Password *
          </label>
          <div className={styles.passwordContainer}>
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              onBlur={handleBlur}
              className={`${styles.input} ${errors.password ? styles.error : ""}`}
              placeholder="Enter your password"
              disabled={isLoading || isLocked}
            />
            <button
              type="button"
              className={styles.eyeButton}
              onClick={togglePasswordVisibility}
              aria-label={showPassword ? "Hide password" : "Show password"}
              disabled={isLoading || isLocked}
            >
              {showPassword ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                  <line x1="1" y1="1" x2="23" y2="23"></line>
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
              )}
            </button>
          </div>
          {errors.password && (
            <span className={styles.errorMsgLeft}>{errors.password}</span>
          )}
        </div>

        {/* Remember Me & Forgot Password */}
        <div className={styles.optionsRow}>
          <label className={styles.checkboxGroup}>
            <input
              type="checkbox"
              name="rememberMe"
              checked={formData.rememberMe}
              onChange={handleInputChange}
              className={styles.checkbox}
              disabled={isLoading || isLocked}
            />
            <span className={styles.checkboxLabel}>Remember me</span>
          </label>
          
          <button
            type="button"
            className={styles.forgotLink}
            onClick={() => alert("Forgot password functionality would be implemented here")}
            disabled={isLoading || isLocked}
          >
            Forgot Password?
          </button>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className={`${styles.submitButton} ${isLoading ? styles.loading : ""}`}
          disabled={isLoading || isLocked}
        >
          {isLoading ? (
            <>
              <div className={styles.spinner}></div>
              Login...
            </>
          ) : isLocked ? (
            `Locked (${countdown}s)`
          ) : (
            "🚀 Login"
          )}
        </button>

        {/* Social Login Section */}
        <div className={styles.divider}>
          <span>or continue with</span>
        </div>

        <div className={styles.socialButtons}>
          <button
            type="button"
            className={`${styles.socialButton} ${styles.google}`}
            disabled={isLoading || isLocked}
            onClick={() => alert("Google login would be implemented here")}
          >
            <svg width="20" height="20" viewBox="0 0 24 24">
              <path fill="#4285f4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34a853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#fbbc05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#ea4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Google
          </button>
          
          <button
            type="button"
            className={`${styles.socialButton} ${styles.github}`}
            disabled={isLoading || isLocked}
            onClick={() => alert("GitHub login would be implemented here")}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
            </svg>
            GitHub
          </button>
        </div>



        {/* Sign Up Link */}
        <div className={styles.signupLink}>
          Don't have an account? 
          <button
            type="button"
            className={styles.linkButton}
            onClick={onNavigateToRegister}
          >
            Create Account
          </button>
        </div>
        </form>
      </div>
    </div>
  );
};

export default LoginForm;