import { useState } from "react";
import SalesAnalytics from "./pages/Chat";

function App() {
  const [count, setCount] = useState(0);

  return (
    <>
      <SalesAnalytics />
    </>
  );
}

export default App;
