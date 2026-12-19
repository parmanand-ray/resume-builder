// /app ke andar ke pages ka layout — login nahi hai to Login page dikhao.
import { Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import AppNavbar from "../components/layout/AppNavbar";
import Loader from "../components/ui/Loader";
import Login from "./Login";

const Layout = () => {
  const { user, loading } = useSelector((state) => state.auth);

  if (loading) return <Loader label="Checking your session..." />;
  if (!user) return <Login />;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <AppNavbar />
      <Outlet />
    </div>
  );
};

export default Layout;
