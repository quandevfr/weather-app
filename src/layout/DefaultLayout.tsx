// Libs
import { Outlet } from "react-router";

const DefaultLayout = () => {
  return (
    <div className="relative w-full min-h-screen overflow-x-hidden min-h-dvh">
      <Outlet />
    </div>
  );
};

export default DefaultLayout;
