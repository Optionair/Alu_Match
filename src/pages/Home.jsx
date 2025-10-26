// src/pages/Home.jsx
import React from 'react'
import { useNavigate, Link } from 'react-router-dom'
import '../styles/Home.css'   

export default function Home() {
  const navigate = useNavigate()

  function joinAs(type) {
    sessionStorage.setItem('accountType', type)
    // navigate to the registration route
    navigate('/reg')
  }

  return (
    <div className="home-root">
      <header>
        <h1>Bridge the Gap Network</h1>
        <p className="subtitle">Connecting Students with Alumni for Mentorship and Opportunities</p>
      </header>

      <div className="card-container">
        <div className="card student">
          <h3>For Students</h3>
          <p>Find mentors, internships, and career guidance from experienced alumni</p>
          <ul>
            <li>Connect with industry professionals</li>
            <li>Access exclusive job opportunities</li>
            <li>Get personalized career advice</li>
            <li>Join networking events and webinars</li>
          </ul>
          <button className="btn" onClick={() => joinAs('student')}>Join as Student</button>
        </div>

        <div className="card alumni">
          <h3>For Alumni</h3>
          <p>Share your expertise and help the next generation succeed</p>
          <ul>
            <li>Mentor promising students</li>
            <li>Post job opportunities</li>
            <li>Share industry insights</li>
            <li>Build your professional network</li>
          </ul>
          <button className="btn" onClick={() => joinAs('alumni')}>Join as Alumni</button>
        </div>
      </div>

      <div className="signin-section">
        <p>Already have an account?</p>
        {/* using Link to avoid full page reload */}
        <Link to="/Log" className="signin-btn">Sign In</Link>
      </div>
    </div>
  )
}
