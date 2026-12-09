import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import DocumentMeta from "./components/DocumentMeta";
import Analytics from "./components/Analytics";
import DeferredThirdParty from "./components/DeferredThirdParty";
import ErrorBoundary from "./components/ErrorBoundary";
import Home from "./pages/Home";
import AboutPage from "./pages/AboutPage";
import ServicesPage from "./pages/ServicesPage";
import ToolsPage from "./pages/ToolsPage";
import ProjectsPage from "./pages/ProjectsPage";
import ContactPage from "./pages/ContactPage";
import BlogPage from "./pages/BlogPage";
import BlogPostPage from "./pages/BlogPostPage";
import CvPage from "./pages/CvPage";
import NotFoundPage from "./pages/NotFoundPage";

const AdminLogin = lazy(() => import("./pages/admin/AdminLogin"));
const AdminLayout = lazy(() => import("./pages/admin/AdminLayout"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminPosts = lazy(() => import("./pages/admin/AdminPosts"));
const AdminProjects = lazy(() => import("./pages/admin/AdminProjects"));
const AdminMessages = lazy(() => import("./pages/admin/AdminMessages"));
const AdminComments = lazy(() => import("./pages/admin/AdminComments"));
const AdminExperiences = lazy(() => import("./pages/admin/AdminExperiences"));
const AdminEducation = lazy(() => import("./pages/admin/AdminEducation"));
const AdminCertifications = lazy(() => import("./pages/admin/AdminCertifications"));
const AdminAnalytics = lazy(() => import("./pages/admin/AdminAnalytics"));
const AdminCv = lazy(() => import("./pages/admin/AdminCv"));

function AdminFallback() {
  return <div className="admin-page__loading">Loading…</div>;
}

export default function App() {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <DocumentMeta />
        <Analytics />
        <DeferredThirdParty />
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="projects" element={<ProjectsPage />} />
            <Route path="contact" element={<ContactPage />} />
            <Route path="blog" element={<BlogPage />} />
            <Route path="blog/:slug" element={<BlogPostPage />} />
            <Route path="services" element={<ServicesPage />} />
            <Route path="tools" element={<ToolsPage />} />
            <Route path="cv" element={<CvPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          <Route
            path="admin/login"
            element={
              <Suspense fallback={<AdminFallback />}>
                <AdminLogin />
              </Suspense>
            }
          />
          <Route
            path="admin"
            element={
              <Suspense fallback={<AdminFallback />}>
                <AdminLayout />
              </Suspense>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="posts" element={<AdminPosts />} />
            <Route path="projects" element={<AdminProjects />} />
            <Route path="messages" element={<AdminMessages />} />
            <Route path="comments" element={<AdminComments />} />
            <Route path="experiences" element={<AdminExperiences />} />
            <Route path="education" element={<AdminEducation />} />
            <Route path="certifications" element={<AdminCertifications />} />
            <Route path="cv" element={<AdminCv />} />
            <Route path="analytics" element={<AdminAnalytics />} />
          </Route>

        </Routes>
      </ErrorBoundary>
    </BrowserRouter>
  );
}
