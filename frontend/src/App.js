import "@/App.css";
import "@/admin.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { Toaster } from "@/components/ui/sonner";
import SiteLayout from "@/components/site/SiteLayout";
import Home from "@/pages/Home";
import Murtis from "@/pages/Murtis";
import MurtiDetail from "@/pages/MurtiDetail";
import Journal from "@/pages/Journal";
import Article from "@/pages/Article";
import About from "@/pages/About";
import NotFound from "@/pages/NotFound";
import { AuthProvider, Protected } from "@/admin/auth";
import AdminLogin from "@/admin/AdminLogin";
import AdminLayout from "@/admin/AdminLayout";
import AdminOverview from "@/admin/AdminOverview";
import AdminEnquiries from "@/admin/AdminEnquiries";
import AdminIdols from "@/admin/AdminIdols";
import AdminPosts from "@/admin/AdminPosts";
import PostEditor from "@/admin/PostEditor";

export default function App() {
  return (
    <HelmetProvider>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route element={<SiteLayout />}>
              <Route index element={<Home />} />
              <Route path="murtis" element={<Murtis />} />
              <Route path="murtis/:slug" element={<MurtiDetail />} />
              <Route path="journal" element={<Journal />} />
              <Route path="journal/:slug" element={<Article />} />
              <Route path="about" element={<About />} />
              <Route path="*" element={<NotFound />} />
            </Route>
            <Route path="admin/login" element={<AdminLogin />} />
            <Route path="admin" element={<Protected><AdminLayout /></Protected>}>
              <Route index element={<AdminOverview />} />
              <Route path="enquiries" element={<AdminEnquiries />} />
              <Route path="murtis" element={<AdminIdols />} />
              <Route path="journal" element={<AdminPosts />} />
              <Route path="journal/:id" element={<PostEditor />} />
            </Route>
          </Routes>
        </AuthProvider>
        <Toaster position="top-center" richColors />
      </BrowserRouter>
    </HelmetProvider>
  );
}
