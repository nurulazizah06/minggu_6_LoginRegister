import React, { useState } from "react";
import styles from "./RegistrationForm.module.css";

const EnhancedRegistrationForm = ({ onRegistrationSuccess, onNavigateToLogin }) => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    gender: "",
    dateOfBirth: "",
    phone: "",
    agreeToTerms: false,
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    const newValue = type === "checkbox" ? checked : value;
    
    setFormData((prev) => ({
      ...prev,
      [name]: newValue,
    }));

    // Create updated formData for validation
    const updatedFormData = { ...formData, [name]: newValue };

    // Real-time validation for touched fields
    if (touched[name]) {
      const fieldError = validateField(name, newValue, updatedFormData);
      setErrors((prev) => ({
        ...prev,
        [name]: fieldError,
      }));
    }

    // Real-time password matching validation
    if (name === "password" && formData.confirmPassword && touched.confirmPassword) {
      // When password changes, re-validate confirmPassword
      const confirmError = validateField("confirmPassword", formData.confirmPassword, updatedFormData);
      setErrors((prev) => ({
        ...prev,
        confirmPassword: confirmError,
      }));
    }
    
    if (name === "confirmPassword") {
      // When confirmPassword changes, validate immediately
      const confirmError = validateField("confirmPassword", newValue, updatedFormData);
      setErrors((prev) => ({
        ...prev,
        confirmPassword: confirmError,
      }));
      // Mark as touched for real-time validation
      setTouched((prev) => ({ ...prev, confirmPassword: true }));
    }

    if (name === "dateOfBirth") {
      // When dateOfBirth changes, validate immediately
      const dateError = validateField("dateOfBirth", newValue, updatedFormData);
      setErrors((prev) => ({
        ...prev,
        dateOfBirth: dateError,
      }));
      // Mark as touched for real-time validation
      setTouched((prev) => ({ ...prev, dateOfBirth: true }));
    }
  };

  const handleBlur = (e) => {
    const { name, value, type, checked } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const fieldError = validateField(name, type === "checkbox" ? checked : value, formData);
    setErrors((prev) => ({ ...prev, [name]: fieldError }));
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  const validateField = (name, value, currentFormData = formData) => {
    switch (name) {
      case "firstName":
        if (!value.trim()) return "First name is required";
        if (value.length < 2) return "First name must be at least 2 characters";
        return "";
      case "lastName":
        if (!value.trim()) return "Last name is required";
        if (value.length < 2) return "Last name must be at least 2 characters";
        return "";
      case "email":
        if (!value.trim()) return "Email is required";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Please enter a valid email address";
        return "";
      case "password":
        if (!value) return "Password is required";
        if (value.length < 8) return "Password must be at least 8 characters";
        if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(value)) {
          return "Password must contain uppercase, lowercase, and numbers";
        }
        return "";
      case "confirmPassword":
        if (!value) return "Please confirm your password";
        if (value !== currentFormData.password) return "Passwords do not match";
        return "";
      case "gender":
        if (!value) return "Please select your gender";
        return "";
      case "dateOfBirth":
        if (!value) return "Date of birth is required";
        const birthDate = new Date(value);
        const today = new Date();
        const age = today.getFullYear() - birthDate.getFullYear();
        if (age < 13) return "You must be at least 13 years old";
        return "";
      case "phone":
        if (!value.trim()) return "Phone number is required";
        if (!/^[+]?[1-9][\d]{0,15}$/.test(value.replace(/[\s\-()]/g, ""))) {
          return "Please enter a valid phone number";
        }
        return "";
      case "agreeToTerms":
        if (!value) return "You must agree to the terms and conditions";
        return "";
      default:
        return "";
    }
  };

  const validateForm = () => {
    const newErrors = {};
    let isValid = true;
    Object.keys(formData).forEach((field) => {
      const error = validateField(field, formData[field]);
      if (error) {
        newErrors[field] = error;
        isValid = false;
      }
    });
    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const allTouched = {};
    Object.keys(formData).forEach((field) => (allTouched[field] = true));
    setTouched(allTouched);

    if (validateForm()) {
      // Prepare user data for registration
      const userData = {
        fullName: `${formData.firstName} ${formData.lastName}`,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        dateOfBirth: formData.dateOfBirth,
        gender: formData.gender,
        address: "Not specified" // Default value
      };

      // Call the registration success handler
      if (onRegistrationSuccess) {
        const result = onRegistrationSuccess(userData);
        if (result.success) {
          setIsSubmitted(true);
          setFormData({
            firstName: "",
            lastName: "",
            email: "",
            password: "",
            confirmPassword: "",
            gender: "",
            dateOfBirth: "",
            phone: "",
            agreeToTerms: false,
          });
          setTouched({});
        }
      }
    }
  };

  const getPasswordStrength = (password) => {
    if (!password) return { strength: 0, label: "" };
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    const labels = ["Very Weak", "Weak", "Fair", "Good", "Strong", "Very Strong"];
    return { strength, label: labels[strength] };
  };

  const passwordStrength = getPasswordStrength(formData.password);

  if (isSubmitted) {
    return (
      <div className={styles.container}>
        <div className={styles.successMessage}>
          <h3>🎉 Registration Successful!</h3>
          <p>Thank you for registering. We've sent a confirmation email to your inbox.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.form}>
        <div className={styles.header}>
          <h1 className={styles.title}>Create Account</h1>
          <p className={styles.subtitle}>Join our community today</p>
        </div>

        <form onSubmit={handleSubmit}>
        {/* Name Fields */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
          <div className={styles.formGroup}>
            <label className={styles.label}>First Name *</label>
            <input type="text" name="firstName" value={formData.firstName} onChange={handleInputChange} onBlur={handleBlur} className={`${styles.input} ${errors.firstName ? styles.error : ""}`} placeholder="Enter your first name" />
            {errors.firstName && <span className={styles.errorMsg}>{errors.firstName}</span>}
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>Last Name *</label>
            <input type="text" name="lastName" value={formData.lastName} onChange={handleInputChange} onBlur={handleBlur} className={`${styles.input} ${errors.lastName ? styles.error : ""}`} placeholder="Enter your last name" />
            {errors.lastName && <span className={styles.errorMsg}>{errors.lastName}</span>}
          </div>
        </div>

        {/* Email */}
        <div className={styles.formGroup}>
          <label className={styles.label}>Email Address *</label>
          <input type="email" name="email" value={formData.email} onChange={handleInputChange} onBlur={handleBlur} className={`${styles.input} ${errors.email ? styles.error : ""}`} placeholder="youremail@gmail.com" />
          {errors.email && <span className={styles.errorMsg}>{errors.email}</span>}
        </div>

        {/* Password & Confirm */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
          <div className={styles.formGroup}>
            <label className={styles.label}>Password *</label>
            <div className={styles.passwordContainer}>
              <input 
                type={showPassword ? "text" : "password"} 
                name="password" 
                value={formData.password} 
                onChange={handleInputChange} 
                onBlur={handleBlur} 
                className={`${styles.input} ${errors.password ? styles.error : ""}`} 
                placeholder="Create a strong password" 
              />
              <button
                type="button"
                className={styles.eyeButton}
                onClick={togglePasswordVisibility}
                aria-label={showPassword ? "Hide password" : "Show password"}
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
            {/* Password Strength */}
            {formData.password && (
              <div style={{ marginTop: "0.5rem" }}>
                <div style={{ display: "flex", gap: "2px", marginBottom: "0.25rem" }}>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div
                      key={i}
                      style={{
                        flex: 1,
                        height: "4px",
                        backgroundColor: i <= passwordStrength.strength ? ["#e74c3c", "#e67e22", "#f1c40f", "#2ecc71", "#27ae60"][i - 1] : "#ecf0f1",
                        borderRadius: "2px",
                      }}
                    />
                  ))}
                </div>
                <span
                  style={{
                    fontSize: "0.8rem",
                    color: passwordStrength.strength >= 4 ? "#27ae60" : passwordStrength.strength >= 3 ? "#f1c40f" : "#e74c3c",
                  }}
                >
                  Strength: {passwordStrength.label}
                </span>
              </div>
            )}
            {errors.password && <span className={styles.errorMsg}>{errors.password}</span>}
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>Confirm Password *</label>
            <div className={styles.passwordContainer}>
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                onBlur={handleBlur}
                className={`${styles.input} ${errors.confirmPassword ? styles.error : ""}`}
                placeholder="Confirm your password"
              />
              <button
                type="button"
                className={styles.eyeButton}
                onClick={toggleConfirmPasswordVisibility}
                aria-label={showConfirmPassword ? "Hide password" : "Show password"}
              >
                {showConfirmPassword ? (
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
            {errors.confirmPassword && <span className={styles.errorMsg}>{errors.confirmPassword}</span>}
          </div>
        </div>

        {/* Gender & DOB */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
          <div className={styles.formGroup}>
            <label className={styles.label}>Gender *</label>
            <select name="gender" value={formData.gender} onChange={handleInputChange} onBlur={handleBlur} className={styles.select}>
              <option value="">Select gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              {/* <option value="other">Other</option>
              <option value="prefer-not-to-say">Prefer not to say</option> */}
            </select>
            {errors.gender && <span className={styles.errorMsg}>{errors.gender}</span>}
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>Date of Birth *</label>
            <input type="date" name="dateOfBirth" value={formData.dateOfBirth} onChange={handleInputChange} onBlur={handleBlur} className={`${styles.input} ${errors.dateOfBirth ? styles.error : ""}`} />
            {errors.dateOfBirth && <span className={styles.errorMsg}>{errors.dateOfBirth}</span>}
          </div>
        </div>

        {/* Phone */}
        <div className={styles.formGroup}>
          <label className={styles.label}>Phone Number *</label>
          <input type="tel" name="phone" value={formData.phone} onChange={handleInputChange} onBlur={handleBlur} className={`${styles.input} ${errors.phone ? styles.error : ""}`} placeholder="+1 234 567 8900" />
          {errors.phone && <span className={styles.errorMsg}>{errors.phone}</span>}
        </div>

        {/* Terms */}
        <div className={styles.formGroup}>
          <label className={styles.checkboxGroup}>
            <input type="checkbox" name="agreeToTerms" checked={formData.agreeToTerms} onChange={handleInputChange} onBlur={handleBlur} className={styles.checkbox} />
            <span className={styles.checkboxLabel}>I agree to the Terms and Conditions and Privacy Policy</span>
          </label>
          {errors.agreeToTerms && <span className={styles.errorMsg}>{errors.agreeToTerms}</span>}
        </div>

        {/* Submit */}
        <button type="submit" className={styles.submitButton}>
          Create Account
        </button>

        {/* Login Link */}
        <div style={{ 
          textAlign: 'center', 
          marginTop: '1rem',
          fontSize: '0.875rem',
          color: '#666' 
        }}>
          Already have an account? 
          <button
            type="button"
            onClick={onNavigateToLogin}
            style={{
              background: 'none',
              border: 'none',
              color: '#667eea',
              cursor: 'pointer',
              textDecoration: 'underline',
              fontSize: '0.875rem',
              marginLeft: '0.25rem'
            }}
          >
            Login
          </button>
        </div>
        </form>
      </div>
    </div>
  );
};

export default EnhancedRegistrationForm;