import {StrictMode} from "react";
import {createRoot} from "react-dom/client";
import "./index.css";
import "swiper/swiper-bundle.css";
import "flatpickr/dist/flatpickr.css";
import App from "./App.tsx";
import {AppWrapper} from "./components/common/PageMeta.tsx";
import {ThemeProvider} from "./context/ThemeContext.tsx";
import {GoogleOAuthProvider} from "@react-oauth/google";
import {GOOGLE_CLIENT_ID} from "./config/config.ts";

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <ThemeProvider>
            <AppWrapper>
                <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
                    <App/>
                </GoogleOAuthProvider>
            </AppWrapper>
        </ThemeProvider>
    </StrictMode>,
);
