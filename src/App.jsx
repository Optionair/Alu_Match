import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Reg from './pages/Reg'
import Log from './pages/Log'
import StuDash from "./pages/StuDash";


export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/reg" element={<Reg />} />
      <Route path="/log" element={<Log />} />
        <Route path="/StuDash" element={<StuDash/>} />

      {/* add other routes as needed */}
    </Routes>
  )
}
