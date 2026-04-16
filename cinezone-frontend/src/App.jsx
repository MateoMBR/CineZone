import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import PrivateRoute from './components/PrivateRoute'
import AdminRoute from './components/AdminRoute'
import Home from './pages/Home'
import Films from './pages/Films'
import FilmDetail from './pages/FilmDetail'
import Login from './pages/Login'
import Register from './pages/Register'
import Profile from './pages/Profile'
import Chat from './pages/Chat'
import AdminFilms from './pages/admin/AdminFilms'
import AdminUsers from './pages/admin/AdminUsers'

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/"          element={<Home />} />
          <Route path="/films"     element={<Films />} />
          <Route path="/films/:id" element={<FilmDetail />} />
          <Route path="/login"     element={<Login />} />
          <Route path="/register"  element={<Register />} />
          <Route path="/chat"      element={<Chat />} />
          <Route element={<PrivateRoute />}>
            <Route path="/profil" element={<Profile />} />
          </Route>
          <Route element={<AdminRoute />}>
            <Route path="/admin/films" element={<AdminFilms />} />
            <Route path="/admin/users" element={<AdminUsers />} />
          </Route>
        </Routes>
      </main>
    </>
  )
}
