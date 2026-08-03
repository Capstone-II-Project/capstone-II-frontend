import { useState } from 'react'
import { Route, Routes } from 'react-router'

import Rendering from './pages/Rendering';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import MovieDetails from './pages/MovieDetails';
import MyStuff from './pages/MyStuff';
import Search from './pages/Search';

function App() {

  return (
      <Routes>
        <Route path='/' element={<Rendering />}>
          <Route index element={<Home />}/>
          <Route path='logIn' element={<Login />}/>
          <Route path='signUp' element={<Signup />}/>
          <Route path='movie/:id' element={<MovieDetails type="movie"/>}/>
          <Route path='tv/:id' element={<MovieDetails type="tv" />}/>
          <Route path='mystuff' element={<MyStuff />}/>
          <Route path='search' element={<Search />}/>
        </Route>
      </Routes>
  )
}

export default App
