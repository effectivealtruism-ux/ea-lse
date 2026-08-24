import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { queryClientInstance } from '@/lib/query-client';
import PageNotFound from '@/lib/PageNotFound';

import Home from '@/pages/Home';
import Verify from '@/pages/Verify';
import CohortProjects from '@/pages/CohortProjects';
import ProjectDetail from '@/pages/ProjectDetail';
import Admin from '@/pages/Admin';
import AdminProjects from '@/pages/AdminProjects';

function App() {
  return (
    <QueryClientProvider client={queryClientInstance}>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/Home" element={<Home />} />
          <Route path="/Verify" element={<Verify />} />
          <Route path="/CohortProjects" element={<CohortProjects />} />
          <Route path="/ProjectDetail" element={<ProjectDetail />} />
          <Route path="/Admin" element={<Admin />} />
          <Route path="/AdminProjects" element={<AdminProjects />} />
          <Route path="*" element={<PageNotFound />} />
        </Routes>
      </Router>
      <Toaster />
    </QueryClientProvider>
  );
}

export default App;
