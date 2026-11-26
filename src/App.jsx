import { Route, Routes } from 'react-router-dom'
import { isSupabaseConfigured } from '@/lib/supabase'
import { AppShell } from '@/components/layout/AppShell'
import { ProtectedRoute, AdminRoute, GuestRoute } from '@/components/layout/RouteGuards'
import { SetupScreen } from '@/components/common/SetupScreen'
import Landing from '@/pages/Landing'
import Login from '@/pages/Login'
import Signup from '@/pages/Signup'
import Home from '@/pages/Home'
import Clubs from '@/pages/Clubs'
import ClubDetail from '@/pages/ClubDetail'
import PostDetail from '@/pages/PostDetail'
import RequestClub from '@/pages/RequestClub'
import Announcements from '@/pages/Announcements'
import Events from '@/pages/Events'
import Bookmarks from '@/pages/Bookmarks'
import Profile from '@/pages/Profile'
import NotFound from '@/pages/NotFound'
import AdminDashboard from '@/pages/admin/AdminDashboard'
import ClubRequests from '@/pages/admin/ClubRequests'
import Moderators from '@/pages/admin/Moderators'

// All routes in one place. Guards decide who may open each group.
export default function App() {
  if (!isSupabaseConfigured) return <SetupScreen />

  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path="/home" element={<Home />} />
          <Route path="/clubs" element={<Clubs />} />
          <Route path="/clubs/:slug" element={<ClubDetail />} />
          <Route path="/posts/:id" element={<PostDetail />} />
          <Route path="/requests/new" element={<RequestClub />} />
          <Route path="/announcements" element={<Announcements />} />
          <Route path="/events" element={<Events />} />
          <Route path="/bookmarks" element={<Bookmarks />} />
          <Route path="/u/:username" element={<Profile />} />

          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/requests" element={<ClubRequests />} />
            <Route path="/admin/moderators" element={<Moderators />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
