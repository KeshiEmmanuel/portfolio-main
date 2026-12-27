import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";
import AutomateFreightTeamPage from "./pages/AutomateFreightTeamPage";
import HomePage from "./pages/HomePage";
import ProductDetailsPage from "./pages/ProductDetailsPage";
import WritingAssistantPage from "./pages/WritingAssistantPage";

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/automate-your-freight-team"
          element={<AutomateFreightTeamPage />}
        />
        <Route path="/writing-assistant" element={<WritingAssistantPage />} />
        <Route
          path="/products/writing-assistant"
          element={<Navigate to="/writing-assistant" replace />}
        />
        <Route path="/products/:slug" element={<ProductDetailsPage />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
