import { Navigate, Route, Routes } from 'react-router';
import { useStore } from './lib/store';
import { Shell } from './components/Shell';
import { Setup } from './pages/Setup';
import { Today } from './pages/Today';
import { Train } from './pages/Train';
import { Logger } from './pages/Logger';
import { Exercises } from './pages/Exercises';
import { PlansPage, PlanDetail } from './pages/Plans';
import { FindPlan } from './pages/FindPlan';
import { BuildPlan } from './pages/BuildPlan';
import { Guide } from './pages/Guide';
import { FoodPage } from './pages/Food';
import { Meals } from './pages/Meals';
import { Progress } from './pages/Progress';
import { Settings } from './pages/Settings';
import { TargetsPage } from './pages/Targets';

export function App() {
  const ready = useStore((s) => !!s.profile);
  const home = ready ? '/today' : '/start';
  return (
    <Routes>
      <Route path="start" element={<Setup />} />
      <Route element={ready ? <Shell /> : <Navigate to="/start" replace />}>
        <Route path="today" element={<Today />} />
        <Route path="train" element={<Train />} />
        <Route path="train/session" element={<Logger />} />
        <Route path="train/exercises" element={<Exercises />} />
        <Route path="train/plans" element={<PlansPage />} />
        <Route path="train/plans/:id" element={<PlanDetail />} />
        <Route path="train/find" element={<FindPlan />} />
        <Route path="train/build" element={<BuildPlan />} />
        <Route path="train/build/:id" element={<BuildPlan />} />
        <Route path="train/guide" element={<Guide />} />
        <Route path="food" element={<FoodPage />} />
        <Route path="meals" element={<Meals />} />
        <Route path="progress" element={<Progress />} />
        <Route path="targets" element={<TargetsPage />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to={home} replace />} />
    </Routes>
  );
}
