import ReactDOM from "react-dom/client";
import { App } from "./components/index";

const rootEl = document.getElementById("root");
if (!rootEl) throw new Error("#root not found");
const root = ReactDOM.createRoot(rootEl);
root.render(<App />);
