import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import LandingPage from "./pages/LandingPage";
import AuthPage from "./pages/AuthPage";
import DashboardPage from "./pages/DashboardPage";
import ExplorePage from "./pages/ExplorePage";
import MarketplacePage from "./pages/MarketplacePage";
import CollabPage from "./pages/CollabPage";
import MessagesPage from "./pages/MessagesPage";
import ProfileSetupPage from "./pages/ProfileSetupPage";
import ArtistPage from "./pages/ArtistPage";

import ProtectedRoute from "./components/layout/ProtectedRoute";
import GlobalMusicPlayer from "./components/music/GlobalMusicPlayer";

function App() {
  return (
    <>
      <div className="noise" />

      <Routes>
        <Route path="/" element={<LandingPage />} />

        <Route path="/auth" element={<AuthPage />} />

        <Route path="/artist/:username" element={<ArtistPage />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/explore"
          element={
            <ProtectedRoute>
              <ExplorePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/market"
          element={
            <ProtectedRoute>
              <MarketplacePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/collab"
          element={
            <ProtectedRoute>
              <CollabPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/messages"
          element={
            <ProtectedRoute>
              <MessagesPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/setup"
          element={
            <ProtectedRoute>
              <ProfileSetupPage />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>

      <GlobalMusicPlayer />
    </>
  );
}

export default App;