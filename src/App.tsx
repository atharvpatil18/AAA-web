/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Component, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation, useNavigate, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import FloatingCTA from "./components/FloatingCTA";
import Home from "./pages/Home";

// React.lazy dynamic code splitting for sub-routes to optimize initial bundle load speed
const Mentor = React.lazy(() => import("./pages/Mentor"));
const Programs = React.lazy(() => import("./pages/Programs"));
const ProgramAbacus = React.lazy(() => import("./pages/ProgramAbacus"));
const ProgramVedicMaths = React.lazy(() => import("./pages/ProgramVedicMaths"));
const ProgramSchoolMaths = React.lazy(() => import("./pages/ProgramSchoolMaths"));
const ProgramMentalMaths = React.lazy(() => import("./pages/ProgramMentalMaths"));
const ProgramIpmOlympiad = React.lazy(() => import("./pages/ProgramIpmOlympiad"));
const GuideAbacusVsVedicMaths = React.lazy(() => import("./pages/GuideAbacusVsVedicMaths"));
const GuideDoesAbacusConfuseSchoolMath = React.lazy(() => import("./pages/GuideDoesAbacusConfuseSchoolMath"));
const GuideWhyChildrenUseFingerCounting = React.lazy(() => import("./pages/GuideWhyChildrenUseFingerCounting"));
const GuideWhySmartChildrenMakeSillyMathMistakes = React.lazy(() => import("./pages/GuideWhySmartChildrenMakeSillyMathMistakes"));
const GuideIdealAgeToStartAbacus = React.lazy(() => import("./pages/GuideIdealAgeToStartAbacus"));
const ParentGuidesHub = React.lazy(() => import("./pages/ParentGuidesHub"));
const Contact = React.lazy(() => import("./pages/Contact"));
const Faqs = React.lazy(() => import("./pages/Faqs"));
const CampaignPage = React.lazy(() => import("./pages/CampaignPage"));
const Showcase = React.lazy(() => import("./pages/Showcase"));
const NewsEvents = React.lazy(() => import("./pages/NewsEvents"));
const InteractiveBrochure = React.lazy(() => import("./pages/InteractiveBrochure"));
const PracticeHub = React.lazy(() => import("./pages/PracticeHub"));
const PracticeSession = React.lazy(() => import("./pages/PracticeSession"));
const PracticeResult = React.lazy(() => import("./pages/PracticeResult"));
const Login = React.lazy(() => import("./pages/Login"));
const Blog = React.lazy(() => import("./pages/Blog"));
const BlogPostDetail = React.lazy(() => import("./pages/BlogPostDetail"));
const WorksheetVault = React.lazy(() => import("./pages/WorksheetVault"));
const TeacherFranchise = React.lazy(() => import("./pages/TeacherFranchise"));
const NotFound = React.lazy(() => import("./pages/NotFound"));
const LabAbacusSimulator = React.lazy(() => import("./pages/LabAbacusSimulator"));
const LabVedicMathSutras = React.lazy(() => import("./pages/LabVedicMathSutras"));
const LabSpeedChallenge = React.lazy(() => import("./pages/LabSpeedChallenge"));

import SEOHead from "./components/SEOHead";
import { LanguageProvider } from "./lib/LanguageContext";
import { AuthProvider, useAuth } from "./lib/AuthContext";

// Automatically redirect any legacy hash URLs (e.g. /#/programs -> /programs) so no parent bookmarks break
function LegacyHashRedirector() {
  const navigate = useNavigate();

  useEffect(() => {
    if (window.location.hash && window.location.hash.startsWith("#/")) {
      const cleanPath = window.location.hash.slice(1); // remove leading '#'
      navigate(cleanPath, { replace: true });
    }
  }, [navigate]);

  return null;
}

// Scroll restorer child to reset window scroll position on route switches (preserving anchor hashes)
function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return null;
}

// Route wrapper for Practice Hub and Session views
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-vibrant-orange border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return <>{children}</>;
}

// Global Error Boundary with safe fallback
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null; retryCount: number }
> {
  declare props: { children: React.ReactNode };
  state = {
    hasError: false,
    error: null as Error | null,
    retryCount: 0,
  };

  constructor(props: { children: React.ReactNode }) {
    super(props);
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("UI Render Error Boundary caught:", error, errorInfo);
    if (this.state.retryCount < 1) {
      setTimeout(() => {
        (this as unknown as { setState: Function }).setState((prev: { retryCount: number }) => ({ hasError: false, error: null, retryCount: prev.retryCount + 1 }));
      }, 150);
    }
  }

  render() {
    if (this.state.hasError && this.state.retryCount >= 1) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
          <div className="bg-white border-2 border-slate-200 shadow-xl rounded-3xl p-8 max-w-md w-full text-center space-y-4">
            <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto text-xl font-bold">
              ⚡
            </div>
            <h2 className="text-lg font-black text-slate-900">Practice Session Ready to Reload</h2>
            <p className="text-xs text-slate-600 font-medium leading-relaxed">
              We encountered a temporary render sync issue upon refresh. Click below to reload your speed math session smoothly.
            </p>
            {this.state.error && (
              <div className="bg-slate-100 text-left p-3 rounded-xl border border-slate-300 font-mono text-[11px] text-rose-600 overflow-x-auto max-h-32">
                {this.state.error.message || String(this.state.error)}
              </div>
            )}
            <div className="pt-2 space-y-2">
              <button
                onClick={() => {
                  (this as unknown as { setState: Function }).setState({ hasError: false, error: null, retryCount: 0 });
                  window.location.reload();
                }}
                className="w-full bg-vibrant-orange hover:bg-vibrant-orange/95 text-white font-black py-3 rounded-xl text-xs transition-all shadow-md cursor-pointer uppercase tracking-wider"
              >
                Reload Session
              </button>
              <button
                onClick={() => {
                  window.location.hash = "#/practice";
                  window.location.reload();
                }}
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-xl text-xs transition-all cursor-pointer"
              >
                Back to Practice Hub
              </button>
            </div>
          </div>
        </div>
      );
    }
    return (this.props as { children: React.ReactNode }).children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <AuthProvider>
          <Router>
            <LegacyHashRedirector />
            <ScrollToTop />
            <SEOHead />
            <div className="flex flex-col min-h-screen bg-slate-50 font-sans antialiased text-gray-800">
          
          {/* Sticky Header with alert bar and links */}
          <Navbar />

          {/* Core dynamic route component view */}
          <main className="flex-grow">
            <React.Suspense
              fallback={
                <div className="min-h-[60vh] flex items-center justify-center">
                  <div className="w-8 h-8 border-4 border-vibrant-orange border-t-transparent rounded-full animate-spin"></div>
                </div>
              }
            >
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/mentor" element={<Mentor />} />
                <Route path="/programs" element={<Programs />} />
                <Route path="/programs/abacus" element={<ProgramAbacus />} />
                <Route path="/programs/abacus-maths" element={<Navigate to="/programs/abacus" replace />} />
                <Route path="/programs/vedic-maths" element={<ProgramVedicMaths />} />
                <Route path="/programs/school-maths" element={<ProgramSchoolMaths />} />
                <Route path="/programs/mental-maths" element={<ProgramMentalMaths />} />
                <Route path="/programs/ipm-olympiad" element={<ProgramIpmOlympiad />} />
                <Route path="/programs/olympiad-ipm" element={<Navigate to="/programs/ipm-olympiad" replace />} />
                <Route path="/parent-guides" element={<ParentGuidesHub />} />
                <Route path="/parent-guides/abacus-vs-vedic-maths" element={<GuideAbacusVsVedicMaths />} />
                <Route path="/parent-guides/does-abacus-confuse-school-math" element={<GuideDoesAbacusConfuseSchoolMath />} />
                <Route path="/parent-guides/why-children-use-finger-counting" element={<GuideWhyChildrenUseFingerCounting />} />
                <Route path="/parent-guides/why-smart-children-make-silly-math-mistakes" element={<GuideWhySmartChildrenMakeSillyMathMistakes />} />
                <Route path="/parent-guides/ideal-age-to-start-abacus" element={<GuideIdealAgeToStartAbacus />} />
                
                {/* Authenticated Practice Hub sub-routes */}
                <Route path="/practice" element={<ProtectedRoute><PracticeHub /></ProtectedRoute>} />
                <Route path="/practice/session" element={<ProtectedRoute><PracticeSession /></ProtectedRoute>} />
                <Route path="/practice/results" element={<ProtectedRoute><PracticeResult /></ProtectedRoute>} />
                
                <Route path="/login" element={<Login />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/showcase" element={<Showcase />} />
                <Route path="/gallery" element={<Showcase defaultTab="gallery" />} />
                <Route path="/blog" element={<Blog />} />
                <Route path="/blog/:slug" element={<BlogPostDetail />} />
                <Route path="/news" element={<NewsEvents />} />
                <Route path="/news-events" element={<NewsEvents />} />

                <Route path="/worksheets" element={<WorksheetVault />} />
                <Route path="/teacher-franchise" element={<TeacherFranchise />} />
                <Route path="/faqs" element={<Faqs />} />
                <Route path="/brochure" element={<InteractiveBrochure />} />
                <Route path="/campaigns/:slug" element={<CampaignPage />} />

                {/* Public Interactive Learning Labs */}
                <Route path="/abacus-simulator" element={<LabAbacusSimulator />} />
                <Route path="/labs/abacus" element={<Navigate to="/abacus-simulator" replace />} />
                <Route path="/vedic-maths-sutras" element={<LabVedicMathSutras />} />
                <Route path="/labs/vedic-maths" element={<Navigate to="/vedic-maths-sutras" replace />} />
                <Route path="/speed-challenge" element={<LabSpeedChallenge />} />
                <Route path="/math-quiz" element={<Navigate to="/speed-challenge" replace />} />
                <Route path="/labs/math-challenge" element={<Navigate to="/speed-challenge" replace />} />
                {/* 404 Fallback routing for invalid URLs */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </React.Suspense>
          </main>


          {/* Footers for branding, socials and locations */}
          <Footer />

          {/* Contact WhatsApp balloon */}
          <FloatingCTA />

        </div>
      </Router>
    </AuthProvider>
  </LanguageProvider>
  </ErrorBoundary>
  );
}
