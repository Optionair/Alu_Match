// src/pages/Login.jsx
import React, { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase/firebase";
import { useNavigate } from "react-router-dom";
import '../styles/Log.css'   

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const showMessage = (text, type = "error") => {
    setMessage({ text, type });
    if (type === "success") {
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const clearErrors = () => {
    setMessage(null);
  };

  const setLoadingState = (isLoading) => {
    setLoading(isLoading);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearErrors();

    let hasError = false;
    if (!email) {
      showMessage("Please enter your email address.");
      hasError = true;
    }
    if (!password) {
      showMessage("Please enter your password.");
      hasError = true;
    }
    if (hasError) return;

    setLoadingState(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Save UID in localStorage
      localStorage.setItem("currentUser", user.uid);

      // Fetch account type from Firestore
      const docRef = doc(db, "users", user.uid);
      const docSnap = await getDoc(docRef);

      let accountType = "alumni";
      if (docSnap.exists()) {
        const data = docSnap.data();
        accountType = data.accountType || "alumni";
        localStorage.setItem("accountType", accountType);
        localStorage.setItem("userFullName", data.fullname || "User");
      }

      showMessage("Login successful! Redirecting...", "success");

      // Redirect based on account type
      setTimeout(() => {
        if (accountType === "admin") navigate("/admin");
        else if (accountType === "student") navigate("/StuDash");
        else navigate("/dash");
      }, 1200);

    } catch (error) {
      console.error("Login error:", error);
      let errorMessage = "Login failed. Please try again.";

      if (error.code === "auth/user-not-found") errorMessage = "No account found with this email address.";
      else if (error.code === "auth/wrong-password") errorMessage = "Invalid password. Please try again.";
      else if (error.code === "auth/invalid-email") errorMessage = "Please enter a valid email address.";
      else if (error.code === "auth/too-many-requests") errorMessage = "Too many failed login attempts. Try again later.";
      else if (error.code === "auth/invalid-credential") errorMessage = "Invalid email or password. Please try again.";

      showMessage(errorMessage, "error");
      setLoadingState(false);
    }
  };

      return (
  <div className="login-page-wrapper">
    <div className="particles">
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
    </div>



 <div className="login-container">        <div className="welcome-icon">👋</div>
        <h2>Welcome Back</h2>
        <p>Sign in to your account</p>

        <form onSubmit={handleSubmit} id="loginForm" className="login-form">
          {message && (
            <div className={`messageDiv ${message.type === "success" ? "success" : "error"}`}>
              {message.text}
            </div>
          )}

          <div className="input-group">
            <input
              type="email"
              id="email"
              className={`input-field`}
              placeholder="Email Address"
              value={email}
              onChange={(e) => { setEmail(e.target.value); clearErrors(); }}
              required
            />
          </div>

          <div className="input-group">
            <input
              type="password"
              id="password"
              className={`input-field`}
              placeholder="Password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); clearErrors(); }}
              required
            />
          </div>

          <button type="submit" id="sign" className={`btn ${loading ? "loading" : ""}`} disabled={loading}>
            <span className="loading-spinner" style={{ display: loading ? "inline-block" : "none" }} />
            <span id="buttonText">{loading ? "Signing In..." : "Sign In"}</span>
          </button>

          <div className="register">
            Don't have an account? <a href="/Reg">Register here</a>
          </div>
        </form>
      </div>
    </div>
  );
}
