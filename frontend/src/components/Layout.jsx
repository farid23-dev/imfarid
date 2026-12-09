import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import CustomCursor from "./CustomCursor";
import BackToTop from "./BackToTop";
import FloatingContact from "./FloatingContact";
import "../styles/layout.css";

export default function Layout() {
  return (
    <div className="site-shell">
      <CustomCursor />
      <Navbar />
      <main className="site-main">
        <Outlet />
      </main>
      <FloatingContact />
      <BackToTop />
    </div>
  );
}
