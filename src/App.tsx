import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import AppLayout from "./components/AppLayout";
import Dashboard from "./pages/Dashboard";
import Kanban from "./pages/Kanban";
import TaskList from "./pages/TaskList";
import Agenda from "./pages/Agenda";
import Team from "./pages/Team";
import Sectors from "./pages/Sectors";
import AIAgent from "./pages/AIAgent";
import Automations from "./pages/Automations";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<AppLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/kanban" element={<Kanban />} />
            <Route path="/tasks" element={<TaskList />} />
            <Route path="/agenda" element={<Agenda />} />
            <Route path="/team" element={<Team />} />
            <Route path="/sectors" element={<Sectors />} />
            <Route path="/ai-agent" element={<AIAgent />} />
            <Route path="/automations" element={<Automations />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
