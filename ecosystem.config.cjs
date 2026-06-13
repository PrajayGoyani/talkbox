const fs = require('fs');
const path = require('path');

const IS_DEV = process.env.APP_MODE === "dev";

// Read and parse the central .env file from the backend directory
const dotenvPath = path.resolve(__dirname, 'workspaces/apps/backend/.env');
let envConfig = {};
if (fs.existsSync(dotenvPath)) {
  const fileContent = fs.readFileSync(dotenvPath, 'utf8');
  fileContent.split(/\r?\n/).forEach(line => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
      const parts = trimmed.split('=');
      const key = parts[0].trim();
      let val = parts.slice(1).join('=').trim();
      // Remove enclosing quotes if present
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      envConfig[key] = val;
    }
  });
}

module.exports = {
  apps: [
    {
      name: "chat-app-gateway",
      cwd: "./workspaces/apps/gateway",
      script: "npx",
      args: IS_DEV ? "tsx watch server.ts" : "tsx server.ts",
      env: {
        NODE_ENV: IS_DEV ? "development" : "production",
        ...envConfig,
        PORT: 5000,
      },
    },
    {
      name: "chat-app-auth",
      cwd: "./workspaces/apps/auth",
      script: "bun",
      args: IS_DEV ? "run dev" : "run start",
      env: {
        NODE_ENV: IS_DEV ? "development" : "production",
        ...envConfig,
        PORT: 5001,
      },
    },
    {
      name: "chat-app-user",
      cwd: "./workspaces/apps/user",
      script: "bun",
      args: IS_DEV ? "run dev" : "run start",
      env: {
        NODE_ENV: IS_DEV ? "development" : "production",
        ...envConfig,
        PORT: 5002,
      },
    },
    {
      name: "chat-app-chat",
      cwd: "./workspaces/apps/chat",
      script: "bun",
      args: IS_DEV ? "run dev" : "run start",
      env: {
        NODE_ENV: IS_DEV ? "development" : "production",
        ...envConfig,
        PORT: 5003,
      },
    },
    {
      name: "chat-app-notification",
      cwd: "./workspaces/apps/notification",
      script: "bun",
      args: IS_DEV ? "run dev" : "run start",
      env: {
        NODE_ENV: IS_DEV ? "development" : "production",
        ...envConfig,
        PORT: 5004,
        ENABLE_JOBS: "true",
      },
    },
    {
      name: "chat-app-frontend",
      cwd: "./workspaces/apps/frontend",
      script: "bun",
      args: IS_DEV ? "run dev --host" : "run preview",
      env: {
        NODE_ENV: IS_DEV ? "development" : "production",
      },
    },
  ],
};
