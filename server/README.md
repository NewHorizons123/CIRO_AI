# CIRO AI — Multi-Agent Intelligence Server

This directory contains the production-ready Node.js Express backend server for the **CIRO Emergency OS** multi-agent coordination. It exposes the live orchestration endpoints, parses telemetry, and integrates the **Gemini 3 Flash** models to dynamically generate customized multi-agent logs and rescue outcomes.

---

## 📂 Server Structure

*   `server.js`: The main Express server application and endpoint controllers. Handles CORS, JSON parsing, environment loading, and the live Google Gen AI SDK integration.
*   `package.json`: Defines server scripts and dependencies (`express`, `cors`, `dotenv`, `@google/genai`).

---

## ⚡ Setup & Launch Instructions

To launch the backend server locally and hook it up to your mobile app, follow these simple steps:

### 1. Install Dependencies
Navigate to the `server` directory in your terminal and install all required Node.js packages:
```bash
cd c:\Users\Ahmed\CIRO_AI\server
npm install
```

### 2. Configure Environment Key
The server automatically scans the parent directory's `.env` file (`c:\Users\Ahmed\CIRO_AI\.env`). Ensure the following variable is defined there with your Google AI Studio API Key:
```env
EXPO_PUBLIC_GEMINI_API_KEY=AIzaSy...
```

### 3. Launch the Server
Start the development server using Node.js:
```bash
npm start
```
Upon a successful start, you will see this terminal confirmation:
```text
======================================================
🔥 CIRO Emergency AI Orchestrator running on port 3000
   Status Diagnostic: http://localhost:3000/api/status
   Pipeline Endpoint: http://localhost:3000/api/orchestrate
======================================================
```

---

## 🚀 Exposing via Localtunnel for Expo Go

Since React Native mobile applications run on a physical device or simulator separate from the server host, they cannot access `localhost` directly. You can use **Localtunnel** to create a public HTTPS tunnel to port `3000`:

1.  Keep the Express server running in your first terminal.
2.  Open a second terminal and execute this command to expose port `3000` with the pre-configured subdomain:
    ```bash
    npx localtunnel --port 3000 --subdomain ciro-emergency-os-demo
    ```
3.  Localtunnel will output the secure public address:
    ```text
    your url is: https://ciro-emergency-os-demo.loca.lt
    ```

Once exposed, the mobile app will automatically establish direct connections and dynamically query your local server in real-time!
