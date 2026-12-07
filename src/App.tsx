import { useState } from "react";
import ScoutDashboard from "./pages/ScoutDashboard";
import PlayerDeepProfile from "./components/profile/PlayerDeepProfile";

export default function App() {
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);

  if (selectedPlayerId) {
    return <PlayerDeepProfile onBack={() => setSelectedPlayerId(null)} />;
  }

  return <ScoutDashboard onSelectPlayer={(id: string) => setSelectedPlayerId(id)} />;
}
