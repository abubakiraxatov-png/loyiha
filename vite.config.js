import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import arizaHandler from "./api/ariza.js";
import { handleAdminRoute } from "./lokal-server.js";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  Object.assign(process.env, env);

  return {
    plugins: [
      react(),
      {
        name: "local-api-and-admin",
        configureServer(server) {
          server.middlewares.use(async (req, res, next) => {
            const pathname = (req.url || "/").split("?")[0];
            if (pathname === "/api/ariza") {
              await arizaHandler(req, res);
              return;
            }
            if (await handleAdminRoute(req, res)) {
              return;
            }
            next();
          });
        }
      }
    ]
  };
});
