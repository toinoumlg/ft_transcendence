import react, {reactCompilerPreset} from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import {defineConfig, loadEnv} from "vite";

// https://vite.dev/config/
export default defineConfig(({mode}) => {
    const env = loadEnv(mode, "..");
    const apiProxyTarget = env.VITE_API_PROXY_TARGET || "http://localhost:3000";

    return {
        envDir: "..",
        devtools: {
            // Remove this `apply` property to enable devtools for build as well
            apply: "serve",
        },
        plugins: [
            tailwindcss(),
            react(),
            babel({presets: [reactCompilerPreset()]}),
        ],
        server: {
            proxy: {
                "/api": {
                    target: apiProxyTarget,
                    changeOrigin: true,
                },
            },
        },
    };
});
