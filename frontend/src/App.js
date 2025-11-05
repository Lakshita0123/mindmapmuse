import React, { useState, useEffect } from 'react';
import '@/App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MindMapMuse from '@/components/MindMapMuse';
import SavedMaps from '@/components/SavedMaps';

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<MindMapMuse />} />
          <Route path="/saved" element={<SavedMaps />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;