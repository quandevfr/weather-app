// Libs
import { Routes, Route } from "react-router";

// Components
import Home from "@/pages/Home";
import DefaultLayout from "./layout/DefaultLayout";
import NotFound from "./pages/NotFound";

function App() {
  return (
    <Routes>
      <Route element={<DefaultLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
