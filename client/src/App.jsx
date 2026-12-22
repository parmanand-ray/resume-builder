// Routes + app start pe user session aur server config load karna.
import { useEffect } from "react";
import { Route, Routes } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Toaster } from "react-hot-toast";
import Home from "./pages/Home";
import Layout from "./pages/Layout";
import Dashboard from "./pages/Dashboard";
import ResumeBuilder from "./pages/ResumeBuilder";
import ParmanandPortfolio from "./pages/ParmanandPortfolio";
import Preview from "./pages/Preview";
import NotFound from "./pages/NotFound";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import AtsChecker from "./pages/AtsChecker";
import api from "./configs/api";
import { login, logout, setLoading } from "./app/features/authSlice";
import { setConfig } from "./app/features/configSlice";
import useTheme from "./hooks/useTheme";

const App = () => {
  const dispatch = useDispatch();
  const { theme } = useTheme();

  useEffect(() => {
    // Saved token ho to user verify karo, warna seedha loading false
    const restoreSession = async () => {
      const token = localStorage.getItem("token");
      if (!token) return dispatch(setLoading(false));
      try {
        const { data } = await api.get("/api/users/data");
        if (data.user) dispatch(login({ token, user: data.user }));
      } catch (error) {
        // Sirf 401 pe token hatao; server down ho to user ko zabardasti logout mat karo
        if (error?.response?.status === 401) dispatch(logout());
      } finally {
        dispatch(setLoading(false));
      }
    };
    // AI / image upload ON hain ya nahi
    const loadConfig = async () => {
      try {
        const { data } = await api.get("/api/config");
        dispatch(setConfig(data));
      } catch {
        dispatch(setConfig({ aiEnabled: false, imageUploadEnabled: false }));
      }
    };
    restoreSession();
    loadConfig();

    // Kisi bhi API call pe 401 aaye to logout
    const onExpired = () => dispatch(logout());
    window.addEventListener("auth:expired", onExpired);
    return () => window.removeEventListener("auth:expired", onExpired);
  }, [dispatch]);

  return (
    <>
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3500,
          style:
            theme === "dark"
              ? { background: "#0f172a", color: "#e2e8f0", border: "1px solid #1e293b", fontSize: 14 }
              : { fontSize: 14 },
        }}
      />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="about-developer" element={<ParmanandPortfolio />} />
        <Route path="ats-checker" element={<AtsChecker />} />
        <Route path="app" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="builder/:resumeId" element={<ResumeBuilder />} />
        </Route>
        <Route path="view/:resumeId" element={<Preview />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password/:token" element={<ResetPassword />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
};

export default App;
