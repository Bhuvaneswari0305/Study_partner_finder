import { useApp } from './context/AppContext';
import AuthView from './components/AuthView';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import ModalHost from './components/ModalHost';
import ToastContainer from './components/ToastContainer';
import DashboardPage from './pages/DashboardPage';
import DiscoverPage from './pages/DiscoverPage';
import RequestsPage from './pages/RequestsPage';
import ChatPage from './pages/ChatPage';
import GroupsPage from './pages/GroupsPage';
import SchedulePage from './pages/SchedulePage';
import ProgressPage from './pages/ProgressPage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';

const PAGES = {
  dashboard: DashboardPage,
  discover: DiscoverPage,
  requests: RequestsPage,
  chat: ChatPage,
  groups: GroupsPage,
  schedule: SchedulePage,
  progress: ProgressPage,
  profile: ProfilePage,
  settings: SettingsPage,
};

export default function App() {
  const { currentUser, page } = useApp();
  const ActivePage = PAGES[page] || DashboardPage;

  return (
    <>
      {!currentUser ? (
        <AuthView />
      ) : (
        <div className="min-h-screen flex flex-col md:flex-row">
          <Sidebar />
          <div className="flex-1 flex flex-col min-w-0">
            <Header />
            <main className="p-4 md:p-6 max-w-6xl w-full mx-auto space-y-5">
              <ActivePage />
            </main>
          </div>
        </div>
      )}
      <ModalHost />
      <ToastContainer />
    </>
  );
}
