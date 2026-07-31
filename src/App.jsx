import { useState } from 'react'
import { Route, Routes } from 'react-router'

import Rendering from './pages/Rendering';
import Home from './pages/Home';

function App() {

  return (
      <Routes>
        <Route path='/' element={<Rendering />}>
          <Route index element={<Home />}/>
        </Route>
      </Routes>
  )
}

export default App
