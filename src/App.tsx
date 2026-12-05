import { Route, Routes } from "react-router-dom";
import Console from "./pages/Console";
import ResultsIndex from "./pages/ResultsIndex";
import ResultsPage from "./pages/ResultsPage";
import { NotFound } from "./pages/NotFound";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Console />} />
      <Route path="/results" element={<ResultsIndex />} />
      <Route path="/results/:slug" element={<ResultsPage />} />
      <Route path="/p/:partner/results" element={<ResultsIndex />} />
      <Route path="/p/:partner/results/:slug" element={<ResultsPage />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
