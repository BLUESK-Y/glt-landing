import { Route, Routes } from 'react-router-dom';

import { CampaignProvider } from './context/CampaignContext';
import { CampaignPage } from './pages/CampaignPage';
import { HomePage } from './pages/HomePage';

export default function App() {
  return (
    <CampaignProvider>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/run-a-campaign" element={<CampaignPage />} />
      </Routes>
    </CampaignProvider>
  );
}
