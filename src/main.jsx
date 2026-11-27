import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import AdminLockedPage from "./AdminLockedPage.jsx";
import "./styles.css";

const root = ReactDOM.createRoot(document.getElementById("root"));
const route = window.location.pathname.replace(/\/+$/, "") || "/";
const isLocalhost = ["localhost", "127.0.0.1", "::1"].includes(
  window.location.hostname.replace(/^\[|\]$/g, ""),
);

if (route === "/admin" && import.meta.env.DEV && isLocalhost) {
  import("./AdminApp.jsx")
    .then(({ default: AdminApp }) => {
      root.render(<React.StrictMode><AdminApp /></React.StrictMode>);
    })
    .catch((error) => {
      console.error("Could not load the profile editor.", error);
      root.render(<main role="alert">The profile editor could not be loaded. Please reload this page.</main>);
    });
} else if (route === "/admin") {
  root.render(<React.StrictMode><AdminLockedPage /></React.StrictMode>);
} else {
  root.render(<React.StrictMode><App /></React.StrictMode>);
}
