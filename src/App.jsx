import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { DataProvider } from './state/DataContext';
import { AuthProvider, RequireRole } from './state/AuthContext';
import { UIProvider } from './state/UIContext';

import PublicLayout from './components/site/PublicLayout';
import Home from './pages/public/Home';
import PracticeAreas from './pages/public/PracticeAreas';
import ServiceDetail from './pages/public/ServiceDetail';
import Publications, { PublicationDetail } from './pages/public/Publications';
import Contact from './pages/public/Contact';
import International from './pages/public/International';
import Legal from './pages/public/Legal';
import { About, Assistant, NotFoundPage } from './pages/public/Misc';
import Careers, { CareersApply, JobDetail } from './pages/public/Careers';

import AdminLayout, { Gate } from './pages/admin/AdminLayout';
import Login from './pages/admin/Login';
import Dashboard from './pages/admin/Dashboard';
import Leads from './pages/admin/Leads';
import PublicationsAdmin from './pages/admin/PublicationsAdmin';
import Editor from './pages/admin/Editor';
import Newsletter from './pages/admin/Newsletter';
import Visitors from './pages/admin/Visitors';
import { Settings } from './pages/admin/Settings';
import { ChatbotSettings } from './pages/admin/Chatbot';
import Users from './pages/admin/Users';
import Account from './pages/admin/Account';
import CareersAdmin, { JobEditor } from './pages/admin/Careers';

// /publications/:id (old address) → /blogs/:id
function OldBlogLink({ admin = false }) {
  const { id } = useParams();
  return <Navigate to={`${admin ? '/admin' : ''}/blogs/${id}`} replace />;
}

// Remount the editor when switching between publications so its form state resets.
function JobEditorRoute() {
  const { id } = useParams();
  return <JobEditor key={id} />;
}

function EditorRoute() {
  const { id } = useParams();
  return <Editor key={id} />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export function AppRoutes() {
  return (
      <DataProvider>
        <AuthProvider>
          <UIProvider>
            <Routes>
              {/* Public role: open to everyone */}
              <Route element={<PublicLayout />}>
                <Route index element={<Home />} />
                <Route path="about" element={<About />} />
                <Route path="careers" element={<Careers />} />
                <Route path="careers/apply" element={<CareersApply />} />
                <Route path="careers/:id" element={<JobDetail />} />
                <Route path="practice-areas" element={<PracticeAreas />} />
                <Route path="practice-areas/:slug" element={<ServiceDetail />} />
                <Route path="blogs" element={<Publications />} />
                <Route path="blogs/:id" element={<PublicationDetail />} />
                {/* Old addresses keep working. */}
                <Route path="publications" element={<Navigate to="/blogs" replace />} />
                <Route path="publications/:id" element={<OldBlogLink />} />
                <Route path="contact" element={<Contact />} />
                <Route path="international-clients" element={<International />} />
                <Route path="legal" element={<Legal />} />
                <Route path="legal/:tab" element={<Legal />} />
                <Route path="assistant" element={<Assistant />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>

              {/* Admin: signed-in firm staff only; what each person sees depends on their role */}
              <Route path="admin/login" element={<Login />} />
              <Route path="admin" element={<RequireRole role="admin"><AdminLayout /></RequireRole>}>
                <Route index element={<Dashboard />} />
                {/* Each page needs its area in the person's role (Admin → Users & roles). */}
                <Route path="leads" element={<Gate area="leads"><Leads /></Gate>} />
                <Route path="blogs" element={<Gate area="blogs"><PublicationsAdmin /></Gate>} />
                <Route path="blogs/:id" element={<Gate area="blogs"><EditorRoute /></Gate>} />
                <Route path="publications" element={<Navigate to="/admin/blogs" replace />} />
                <Route path="publications/:id" element={<OldBlogLink admin />} />
                <Route path="newsletter" element={<Gate area="newsletter"><Newsletter /></Gate>} />
                <Route path="careers" element={<Gate area="careers"><CareersAdmin /></Gate>} />
                <Route path="careers/jobs/:id" element={<Gate area="careers"><JobEditorRoute /></Gate>} />
                <Route path="visitors" element={<Gate area="visitors"><Visitors /></Gate>} />
                <Route path="chatbot" element={<Gate area="chatbot"><ChatbotSettings /></Gate>} />
                <Route path="users" element={<Gate area="users"><Users /></Gate>} />
                <Route path="settings" element={<Gate area="settings"><Settings /></Gate>} />
                <Route path="account" element={<Account />} />
              </Route>
            </Routes>
          </UIProvider>
        </AuthProvider>
      </DataProvider>
  );
}
