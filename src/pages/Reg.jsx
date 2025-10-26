// src/pages/Reg.jsx
import React, { useState, useRef } from "react";
import { auth, db, storage } from "../firebase/firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, getDoc, query, collection, where, getDocs } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import '../styles/Reg.css';

export default function Reg() {
  const [fullname, setFullname] = useState("");
  const [idNumber, setIdNumber] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accountType, setAccountType] = useState("student");
  const [availability, setAvailability] = useState("");
  const [skills, setSkills] = useState([]);
  const [goals, setGoals] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null); // {type, title, message}

  const fileInputRef = useRef(null);

  const showToast = (title, message, type = "info") => {
    setToast({ title, message, type });
    setTimeout(() => setToast(null), 5000);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast("File Too Large", "Image must be smaller than 5MB", "error");
      return;
    }
    setSelectedFile(file);
  };

  const addListItem = (value, forType) => {
    if (!value) return;
    if (forType === "skill") {
      setSkills(prev => [...prev, value]);
    } else {
      setGoals(prev => [...prev, value]);
    }
  };

  const removeListItem = (index, forType) => {
    if (forType === "skill") {
      setSkills(prev => prev.filter((_, i) => i !== index));
    } else {
      setGoals(prev => prev.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // validation
    if (!fullname) return showToast("Required Field", "Full name is required.", "error");
    if (!idNumber) return showToast("Required Field", "ID number is required.", "error");
    if (!email) return showToast("Required Field", "Email is required.", "error");
    if (!password) return showToast("Required Field", "Password is required.", "error");
    if (accountType === "student" && goals.length < 1) return showToast("Goals Required", "Please add at least 1 Goal.", "error");
    if (accountType === "alumni" && skills.length < 1) return showToast("Skills Required", "Please add at least 1 Skill.", "error");
    if (!availability) return showToast("Availability Required", "Please enter your Availability.", "error");

    setLoading(true);

    try {
      // STEP 1 - check registeredIds collection (doc id is the idNumber)
      const idDocRef = doc(db, "registeredIds", idNumber);
      const idDocSnap = await getDoc(idDocRef);

      if (!idDocSnap.exists()) {
        setLoading(false);
        return showToast("Invalid ID", "This ID number is not registered. Contact admin.", "error");
      }

      // STEP 1.5 - check accountType match
      const idData = idDocSnap.data();
      const registeredType = (idData?.accountType || "").toLowerCase().trim();
      if (registeredType !== accountType.toLowerCase()) {
        setLoading(false);
        const correctType = registeredType === "student" ? "Student" : "Alumni";
        return showToast("Account Type Mismatch", `This ID is registered as ${correctType}.`, "error");
      }

      // STEP 2 - check if ID already used in users collection
      const usersRef = collection(db, "users");
      const userQuery = query(usersRef, where("idNumber", "==", idNumber));
      const userSnapshot = await getDocs(userQuery);
      if (!userSnapshot.empty) {
        setLoading(false);
        return showToast("ID Already Used", "This ID already created an account.", "error");
      }

      // STEP 3 - create Firebase Auth user
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // STEP 4 - upload profile picture (optional)
      let profilePictureURL = "";
      if (selectedFile) {
        const storageRef = ref(storage, `profile-pictures/${user.uid}`);
        await uploadBytes(storageRef, selectedFile);
        profilePictureURL = await getDownloadURL(storageRef);
      }

      const userData = {
        fullname,
        email: user.email,
        uid: user.uid,
        idNumber,
        accountType,
        skills: accountType === "alumni" ? skills : [],
        goals: accountType === "student" ? goals : [],
        availability,
        profilePictureURL,
        createdAt: new Date().toISOString()
      };

      await setDoc(doc(db, "users", user.uid), userData);

      showToast("Success!", "Account created successfully.", "success");

      // redirect as in html file (use location or use react-router navigate)
      setTimeout(() => {
        window.location.href = accountType === "student" ? "/studash" : "/dash";
      }, 1200);

    } catch (err) {
      console.error("Registration error:", err);
      const code = err?.code;
      let message = err?.message || "An error occurred";
      if (code === "auth/email-already-in-use") message = "This email is already registered.";
      if (code === "auth/weak-password") message = "Password should be at least 6 characters.";
      if (code === "auth/invalid-email") message = "Invalid email.";

      showToast("Registration Failed", message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page-wrapper">
      <div className="register-container">
        <h2>Create Account</h2>
        <p>Join Bridge the Gap Network</p>

        <form onSubmit={handleSubmit}>
          {toast && (
            <div className={`messageDiv ${toast.type === "error" ? "error" : "success"}`}>
              <strong>{toast.title}</strong>
              <div>{toast.message}</div>
            </div>
          )}

          <div className="profile-picture-section">
            <label className="section-header">📸 Profile Picture</label>
            <div className="profile-upload-container">
              <div className="profile-preview" id="profilePreview">
                {!selectedFile ? (
                  <svg className="profile-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                  </svg>
                ) : (
                  <img
                    id="profileImage"
                    alt="Profile preview"
                    src={URL.createObjectURL(selectedFile)}
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  />
                )}
              </div>

              <input
                type="file"
                id="profilePictureInput"
                accept="image/*"
                ref={fileInputRef}
                style={{ display: "none" }}
                onChange={handleFileChange}
              />
              <button type="button" className="upload-btn" onClick={() => fileInputRef.current?.click()}>
                Choose Photo
              </button>
              <p className="upload-hint">JPG, PNG or GIF (Max 5MB)</p>
            </div>
          </div>

          <div className="form-row">
            <input className="input-field" placeholder="Full Name" value={fullname} onChange={e => setFullname(e.target.value)} />
            <input className="input-field" placeholder="ID Number" value={idNumber} onChange={e => setIdNumber(e.target.value)} />
          </div>

          <input className="input-field" placeholder="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} />
          <input className="input-field" placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} />

          <div className="account-type">
            <label><input type="radio" name="accountType" value="student" checked={accountType === "student"} onChange={() => setAccountType("student")} /> 🎓 Student</label>
            <label><input type="radio" name="accountType" value="alumni" checked={accountType === "alumni"} onChange={() => setAccountType("alumni")} /> 👨‍💼 Alumni</label>
          </div>

          {/* Skills (alumni) */}
          {accountType === "alumni" && (
            <div id="skillsSection">
              <label className="section-header">💼 Skills & Expertise</label>
              <div className="add-group">
                <select id="skillSelect" className="input-field" onChange={(e) => { if (e.target.value) { addListItem(e.target.value, "skill"); e.target.value = ""; } }}>
                  <option value="">-- Select a Skill --</option>
                  <option value="C">C</option>
                  <option value="C++">C++</option>
                  <option value="C#">C#</option>
                  <option value="Java">Java</option>
                  <option value="Python">Python</option>
                  <option value="JavaScript">JavaScript</option>
                  <option value="PHP">PHP</option>
                  <option value="SQL">SQL</option>
                  <option value="HTML">HTML</option>
                  <option value="CSS">CSS</option>
                </select>
              </div>

              <div className="list-container">
                {skills.map((s, i) => (
                  <div className="list-item" key={i}>
                    {s}
                    <button className="remove-btn" type="button" onClick={() => removeListItem(i, "skill")}>x</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Goals (student) */}
          {accountType === "student" && (
            <div id="goalsSection">
              <label className="section-header">🎯 Goals & Interests</label>
              <div className="add-group">
                <select id="goalSelect" className="input-field" onChange={(e) => { if (e.target.value) { addListItem(e.target.value, "goal"); e.target.value = ""; } }}>
                  <option value="">-- Select a Goal --</option>
                  <option value="Learn C">Learn C</option>
                  <option value="Learn C++">Learn C++</option>
                  <option value="Learn C#">Learn C#</option>
                  <option value="Learn Java">Learn Java</option>
                  <option value="Learn Python">Learn Python</option>
                  <option value="Learn JavaScript">Learn JavaScript</option>
                  <option value="Learn PHP">Learn PHP</option>
                  <option value="Learn SQL">Learn SQL</option>
                  <option value="Learn HTML">Learn HTML</option>
                  <option value="Learn CSS">Learn CSS</option>
                </select>
              </div>

              <div className="list-container">
                {goals.map((g, i) => (
                  <div className="list-item" key={i}>
                    {g}
                    <button className="remove-btn" type="button" onClick={() => removeListItem(i, "goal")}>x</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <label className="section-header">📅 Availability</label>
          <textarea id="availabilityInput" className="input-field" placeholder="When are you available..." value={availability} onChange={e => setAvailability(e.target.value)} />

          <button type="submit" className={`btn ${loading ? "loading" : ""}`} disabled={loading}>
            <span className="loading-spinner" style={{ display: loading ? "inline-block" : "none" }} />
            <span id="buttonText">{loading ? "Processing..." : "Create Account"}</span>
          </button>

          <div className="signin">
            Already have an account? <a href="/log">Sign in here</a>
          </div>
        </form>
      </div>
    </div>
  );
}
