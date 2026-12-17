import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ command, mode }) => {
  if (command === "serve") {
    const env = loadEnv(mode, process.cwd(), "");
    Object.assign(process.env, env);
  }

  return {
    plugins: [
      react(),
      {
        name: "local-api-and-admin",
        async configureServer(server) {
          const { default: arizaHandler } = await import("./api/ariza.js");
          const { handleAdminRoute } = await import("./lib/admin-handler.js");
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
