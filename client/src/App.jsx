import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from './components/layout/PublicLayout';
import DashboardLayout from './components/layout/DashboardLayout';
import ProtectedRoute, { GuestRoute, RoleRoute } from './components/layout/ProtectedRoute';
import { PageLoader } from './components/ui/Spinner';

const Landing = lazy(() => import('./pages/Landing'));
const Expos = lazy(() => import('./pages/Expos'));
const ExpoDetail = lazy(() => import('./pages/ExpoDetail'));
const Exhibitors = lazy(() => import('./pages/Exhibitors'));
const ExhibitorProfile = lazy(() => import('./pages/ExhibitorProfile'));
const NotFound = lazy(() => import('./pages/NotFound'));

const Login = lazy(() => import('./pages/auth/Login'));
const Register = lazy(() => import('./pages/auth/Register'));
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/auth/ResetPassword'));

const Dashboard = lazy(() => import('./pages/app/Dashboard'));
const ManageExpos = lazy(() => import('./pages/app/ManageExpos'));
const ExpoManager = lazy(() => import('./pages/app/ExpoManager'));
const Applications = lazy(() => import('./pages/app/Applications'));
const Analytics = lazy(() => import('./pages/app/Analytics'));
const Users = lazy(() => import('./pages/app/Users'));
const Feedback = lazy(() => import('./pages/app/Feedback'));
const MyApplications = lazy(() => import('./pages/app/MyApplications'));
const ApplyExpo = lazy(() => import('./pages/app/ApplyExpo'));
const MyBooth = lazy(() => import('./pages/app/MyBooth'));
const Agenda = lazy(() => import('./pages/app/Agenda'));
const Messages = lazy(() => import('./pages/app/Messages'));
const Notifications = lazy(() => import('./pages/app/Notifications'));
const Settings = lazy(() => import('./pages/app/Settings'));
const Support = lazy(() => import('./pages/app/Support'));

const managers = ['admin', 'organizer'];

function Loading() {
  return (
    <div className="grid min-h-[70vh] place-items-center">
      <PageLoader label="Opening EventSphere…" />
    </div>
  );
}

export default function App() {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<Landing />} />
          <Route path="/expos" element={<Expos />} />
          <Route path="/expos/:slug" element={<ExpoDetail />} />
          <Route path="/exhibitors" element={<Exhibitors />} />
          <Route path="/exhibitors/:id" element={<ExhibitorProfile />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route
          path="/login"
          element={
            <GuestRoute>
              <Login />
            </GuestRoute>
          }
        />
        <Route
          path="/register"
          element={
            <GuestRoute>
              <Register />
            </GuestRoute>
          }
        />
        <Route
          path="/forgot-password"
          element={
            <GuestRoute>
              <ForgotPassword />
            </GuestRoute>
          }
        />
        <Route
          path="/reset-password/:token"
          element={
            <GuestRoute>
              <ResetPassword />
            </GuestRoute>
          }
        />

        <Route
          path="/app"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/app/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />

          <Route
            path="admin/expos"
            element={
              <RoleRoute roles={managers}>
                <ManageExpos />
              </RoleRoute>
            }
          />
          <Route
            path="admin/expos/:id"
            element={
              <RoleRoute roles={managers}>
                <ExpoManager />
              </RoleRoute>
            }
          />
          <Route
            path="admin/applications"
            element={
              <RoleRoute roles={managers}>
                <Applications />
              </RoleRoute>
            }
          />
          <Route
            path="admin/analytics"
            element={
              <RoleRoute roles={managers}>
                <Analytics />
              </RoleRoute>
            }
          />
          <Route
            path="admin/users"
            element={
              <RoleRoute roles={['admin']}>
                <Users />
              </RoleRoute>
            }
          />
          <Route
            path="admin/feedback"
            element={
              <RoleRoute roles={managers}>
                <Feedback />
              </RoleRoute>
            }
          />

          <Route
            path="exhibitor/applications"
            element={
              <RoleRoute roles={['exhibitor']}>
                <MyApplications />
              </RoleRoute>
            }
          />
          <Route
            path="exhibitor/apply/:expoId"
            element={
              <RoleRoute roles={['exhibitor']}>
                <ApplyExpo />
              </RoleRoute>
            }
          />
          <Route
            path="exhibitor/booth"
            element={
              <RoleRoute roles={['exhibitor']}>
                <MyBooth />
              </RoleRoute>
            }
          />

          <Route path="agenda" element={<Agenda />} />
          <Route path="messages" element={<Messages />} />
          <Route path="messages/:id" element={<Messages />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="settings" element={<Settings />} />
          <Route path="support" element={<Support />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
