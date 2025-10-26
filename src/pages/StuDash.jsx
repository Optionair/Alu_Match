// src/pages/Dashboard.jsx
import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import {
  collection,
  getDocs,
  doc,
  onSnapshot,
  query,
  where,
  getDoc
} from "firebase/firestore";
import { auth, db } from "../firebase/firebase";
import '../styles/Dashboard.css';

function safeTimestampToMillis(ts) {
  try {
    return ts?.toMillis ? ts.toMillis() : (ts?.seconds ? ts.seconds * 1000 : 0);
  } catch {
    return 0;
  }
}

export default function Dashboard() {
  const location = useLocation();
  const [fullname, setFullname] = useState("User");
  const [networkSize, setNetworkSize] = useState(0);
  const [jobCount, setJobCount] = useState(0);
  const [totalMatches, setTotalMatches] = useState(0);
  const [activeChats, setActiveChats] = useState(0);
  const [recentActivity, setRecentActivity] = useState(["Loading latest activity..."]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribeConnections = null;
    let unsubscribeMessages = null;

    const cleanupAndStop = () => {
      if (unsubscribeConnections) unsubscribeConnections();
      if (unsubscribeMessages) unsubscribeMessages();
    };

    const removeAuth = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        cleanupAndStop();
        setLoading(false);
        return;
      }

      const currentUid = user.uid;

      try {
        // Welcome Fullname
        const uSnap = await getDoc(doc(db, "users", currentUid));
        setFullname(uSnap.exists() ? (uSnap.data().fullname || "User") : "User");

        // Network Size
        const usersSnap = await getDocs(collection(db, "users"));
        setNetworkSize(usersSnap.size);

        // Job Opportunities
        const jobsSnap = await getDocs(query(collection(db, "posts"), where("postType", "==", "job")));
        setJobCount(jobsSnap.size);

        // Connections (real-time)
        const connRef = collection(db, "connections");
        unsubscribeConnections = onSnapshot(connRef, async (snap) => {
          let matchesCount = 0;
          let lastMatched = null;

          snap.forEach((cDoc) => {
            const data = cDoc.data();
            if (!data) return;
            if (data.from === currentUid || data.to === currentUid) {
              matchesCount++;
              const createdAtMs = safeTimestampToMillis(data.createdAt);
              if (!lastMatched || createdAtMs > lastMatched.createdAtMs) {
                const otherUid = data.from === currentUid ? data.to : data.from;
                lastMatched = { uid: otherUid, createdAtMs };
              }
            }
          });

          setTotalMatches(matchesCount);

          if (lastMatched) {
            try {
              const otherSnap = await getDoc(doc(db, "users", lastMatched.uid));
              const otherName = otherSnap.exists() ? (otherSnap.data().fullname || "Unknown") : "Unknown";
              setRecentActivity((prev) => {
                const entry = `Last connected via Matching: ${otherName}`;
                const rest = prev.filter((p) => !p.startsWith("Last connected via Matching:"));
                return [entry, ...rest].slice(0, 10);
              });
            } catch (err) {
              console.error("Error fetching last matched user:", err);
            }
          }
        });

        // Messages (real-time)
        const messagesRef = collection(db, "messages");
        unsubscribeMessages = onSnapshot(messagesRef, async (snap) => {
          const activeSet = new Set();
          let latestReceivedMsg = null;

          snap.forEach((mDoc) => {
            const data = mDoc.data();
            if (!data) return;
            const createdAtMs = safeTimestampToMillis(data.createdAt);

            if (data.sender === currentUid || data.receiver === currentUid) {
              const otherUid = data.sender === currentUid ? data.receiver : data.sender;
              activeSet.add(otherUid);
            }

            if (data.receiver === currentUid) {
              if (!latestReceivedMsg || createdAtMs > latestReceivedMsg.createdAtMs) {
                latestReceivedMsg = { createdAtMs, otherUid: data.sender, text: data.text || "" };
              }
            }
          });

          setActiveChats(activeSet.size);

          if (latestReceivedMsg) {
            try {
              const otherSnap = await getDoc(doc(db, "users", latestReceivedMsg.otherUid));
              const otherName = otherSnap.exists() ? (otherSnap.data().fullname || "Unknown") : "Unknown";
              setRecentActivity((prev) => {
                const entry = `Latest message received from ${otherName}`;
                const rest = prev.filter((p) => !p.startsWith("Latest message received from"));
                return [entry, ...rest].slice(0, 10);
              });
            } catch (err) {
              console.error("Error fetching message other user:", err);
            }
          }
        });

      } catch (err) {
        console.error("Dashboard load error:", err);
      } finally {
        setLoading(false);
      }
    });

    return () => {
      removeAuth();
      if (unsubscribeConnections) unsubscribeConnections();
      if (unsubscribeMessages) unsubscribeMessages();
    };
  }, []);

  return (
    <div className="dashboard-root">
      {/* Navbar */}
      <nav className="navbar">
        <div className="logo">Bridge the Gap</div>
        <ul>
          <li className={location.pathname === "/studash" ? "active" : ""}>
            <Link to="/studash" className="navlink">
              <i className="fa fa-home" /> Home
            </Link>
          </li>
          <li className={location.pathname === "/matching" ? "active" : ""}>
            <Link to="/matching" className="navlink">
              <i className="fa fa-heart" /> Matching
            </Link>
          </li>
          <li className={location.pathname === "/message" ? "active" : ""}>
            <Link to="/message" className="navlink">
              <i className="fa fa-envelope" /> Messages
            </Link>
          </li>
          <li className={location.pathname === "/notification" ? "active" : ""}>
            <Link to="/notification" className="navlink">
              <i className="fa fa-bell" /> Notifications
            </Link>
          </li>
          <li className={location.pathname === "/profile" ? "active" : ""}>
            <Link to="/profile" className="navlink">
              <i className="fa fa-user" /> Profile
            </Link>
          </li>
          <li>
            <Link to="/logout" className="navlink">
              <i className="fa fa-sign-out-alt" /> Logout
            </Link>
          </li>
        </ul>
      </nav>

      {/* Dashboard Content */}
      <div className="dashboard">
        <div className="welcome">
          Welcome back, <span id="welcomeMessage">{fullname}</span>!
        </div>
        <div className="sub-text">Ready to connect with amazing Alumni?</div>

        <div className="cards">
          <div className="card">
            <i className="fa fa-heart" />
            <h3>Total Matches</h3>
            <p id="totalMatches">{totalMatches}</p>
          </div>
          <div className="card">
            <i className="fa fa-comments" />
            <h3>Active Chats</h3>
            <p id="activeChats">{activeChats}</p>
          </div>
          <div className="card">
            <i className="fa fa-users" />
            <h3>Network Size</h3>
            <p id="networkSize">{networkSize}</p>
          </div>
          <div className="card">
            <i className="fa fa-briefcase" />
            <h3>Job Opportunities</h3>
            <p id="jobCount">{jobCount}</p>
          </div>
        </div>

        <div className="sections">
          <div className="section">
            <h3>Quick Actions</h3>
            <ul>
              <li onClick={() => window.location.href = "/matching"}>
                <i className="fa fa-search" /> Find Mentor
              </li>
              <li onClick={() => window.location.href = "/message"}>
                <i className="fa fa-envelope" /> View Messages
              </li>
              <li onClick={() => window.location.href = "/profile"}>
                <i className="fa fa-user" /> Profile
              </li>
              <li onClick={() => window.location.href = "/logout"}>
                <i className="fa fa-sign-out-alt" /> Logout
              </li>
            </ul>
          </div>

          <div className="section">
            <h3>Recent Activity</h3>
            <ul id="recentActivity">
              {recentActivity.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}