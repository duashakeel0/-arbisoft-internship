import type { ReactNode } from "react";

import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import "./Layout.css";

type LayoutProps = {
  children: ReactNode;
};

function Layout({ children }: LayoutProps) {
  return (
    <>
      <Navbar />

      <div className="layout">
        <Sidebar />

        <main className="content">{children}</main>
      </div>
    </>
  );
}

export default Layout;