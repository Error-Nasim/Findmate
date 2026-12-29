// App.jsx — Root Shell & Lazy-Loaded Route Configuration
// Routes: /, /feed, /lobby/:id, /activities, /messages, /profile, /admin, /auth/callback

import { Suspense, lazy } from "react";
import { Routes, Route } from "react-router-dom";
import { useAppState } from "./context/AppStateContext.jsx";
import MainLayout from "./components/layout/MainLayout.jsx";

// Lazy-loaded route pages (code-split per route)
const LandingPage = lazy(() => import("./pages/LandingPage.jsx"));
const DiscoverPage = lazy(() => import("./pages/DiscoverPage.jsx"));
const LobbyDetailPage = lazy(() => import("./pages/LobbyDetailPage.jsx"));
const MyLobbiesPage = lazy(() => import("./pages/MyLobbiesPage.jsx"));
const MessagesPage = lazy(() => import("./pages/MessagesPage.jsx"));
const ProfilePage = lazy(() => import("./pages/ProfilePage.jsx"));
const AdminPage = lazy(() => import("./pages/AdminPage.jsx"));
const OAuthCallbackPage = lazy(() => import("./pages/OAuthCallbackPage.jsx"));

export default function App() {
  const { isAuthed } = useAppState();

  return (
    <MainLayout>
      <Suspense fallback={null}>
        <Routes>
          <Route path="/auth/callback" element={<OAuthCallbackPage />} />
          <Route
            path="/"
            element={isAuthed ? <DiscoverPage /> : <LandingPage />}
          />
          <Route path="/feed" element={<DiscoverPage />} />
          <Route path="/lobby/:id" element={<LobbyDetailPage />} />
          <Route
            path="/activities"
            element={isAuthed ? <MyLobbiesPage /> : <LandingPage />}
          />
          <Route
            path="/messages"
            element={isAuthed ? <MessagesPage /> : <LandingPage />}
          />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/profile/:handle" element={<ProfilePage />} />
          <Route path="/user/:handle" element={<ProfilePage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </Suspense>
    </MainLayout>
  );
}
