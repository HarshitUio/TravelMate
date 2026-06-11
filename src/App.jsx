import { Routes, Route } from 'react-router-dom'
import Navbar from './components/layout/Navbar'
import Home from './pages/Home'
import Search from './pages/Search'
import SearchResults from './pages/SearchResults'
import Explore from './pages/Explore'
import Chat from './pages/Chat'
import GroupDetail from './pages/GroupDetail'
import CreateGroup from './pages/CreateGroup'
import Login from './pages/Login'
import Profile from './pages/Profile'
import Notifications from './pages/Notifications'
import MyPosts from './pages/MyPosts'
import AdminDashboard from './pages/AdminDashboard'
import AdminLogin from './pages/AdminLogin'

export default function App() {
  return (
    <div className="min-h-screen bg-cream font-body">
      <Navbar />
      <main className="pt-16">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route path="/search/results" element={<SearchResults />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/group/:id" element={<GroupDetail />} />
          <Route path="/create-group" element={<CreateGroup />} />
          <Route path="/login" element={<Login />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/my-posts" element={<MyPosts />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/login" element={<AdminLogin />} />
        </Routes>
      </main>
    </div>
  )
}