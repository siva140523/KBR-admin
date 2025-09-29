
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// Import WhatsApp tester for development
if (process.env.NODE_ENV !== 'production') {
  import('./utils/whatsAppTester').then(() => {
    console.log('WhatsApp tester loaded for development');
  }).catch(err => {
    console.error('Failed to load WhatsApp tester:', err);
  });
}

createRoot(document.getElementById("root")!).render(<App />);