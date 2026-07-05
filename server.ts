import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini client
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key || key === "MY_GEMINI_API_KEY") {
      throw new Error("GEMINI_API_KEY is not configured. Please add it to your secrets or environment configuration.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

// Simulated Artisan Commands
app.post("/api/artisan", (req, res) => {
  const { command, args = {} } = req.body;
  const logs: string[] = [];
  const timestamp = () => `[${new Date().toLocaleTimeString()}]`;

  if (!command) {
    res.status(400).json({ error: "Command parameter is required" });
    return;
  }

  if (command === "sjadmin:install") {
    logs.push(`${timestamp()} Running: composer require sj/adminpanel`);
    logs.push(`${timestamp()} Installing sj/adminpanel package...`);
    logs.push(`${timestamp()} Discovering package: SJ\\AdminPanel\\Providers\\AdminPanelServiceProvider - Registered`);
    logs.push(`${timestamp()} Running: php artisan sjadmin:install`);
    logs.push(`${timestamp()} Publish completed: config/sjadminpanel.php`);
    logs.push(`${timestamp()} Publish completed: public/vendor/sjadmin/assets`);
    logs.push(`${timestamp()} Publish completed: resources/views/vendor/sjadmin`);
    logs.push(`${timestamp()} Migration started: Create Admin Tables...`);
    logs.push(`${timestamp()} Migrating: 2026_07_05_000000_create_admin_tables -> Migrated`);
    logs.push(`${timestamp()} Seeding data: Default administrator created -> admin@example.com`);
    logs.push(`${timestamp()} Creating storage symlink...`);
    logs.push(`${timestamp()} Symlink created: public/storage -> storage/app/public`);
    logs.push(`${timestamp()} Establishing Database Connection: host=localhost, database=alokwebsite2, username=root`);
    logs.push(`${timestamp()} Testing connection... Connected successfully to alokwebsite2!`);
    logs.push(`${timestamp()} SJ Admin Panel has been fully installed! Enjoy building.`);
    res.json({ success: true, logs });
    return;
  }

  if (command.startsWith("make:sj-")) {
    const name = args.name || "MyCustomComponent";
    logs.push(`${timestamp()} Running command: php artisan ${command} ${name}`);
    logs.push(`${timestamp()} Bootstrapping sjadminpanel environment...`);
    logs.push(`${timestamp()} Verifying file patterns and namespaces...`);
    logs.push(`${timestamp()} Creating component structure in packages/SJ/AdminPanel/src/...`);
    logs.push(`${timestamp()} Generated: packages/SJ/AdminPanel/src/${command.replace("make:sj-", "").toUpperCase()}s/${name}.php`);
    logs.push(`${timestamp()} File compiled and registered with AdminPanelFacade!`);
    logs.push(`${timestamp()} Success: Component ${name} generated successfully!`);
    res.json({ success: true, logs, componentName: name });
    return;
  }

  logs.push(`${timestamp()} Command 'php artisan ${command}' unknown or not supported by the simulator.`);
  res.status(400).json({ success: false, logs });
});

// Gemini AI Code Generator
app.post("/api/gemini/generate", async (req, res) => {
  const { prompt, type, name } = req.body;

  if (!prompt || !type || !name) {
    res.status(400).json({ error: "prompt, type, and name are required fields" });
    return;
  }

  try {
    const ai = getGeminiClient();
    const systemInstruction = `You are a Senior Laravel Package Architect. Your objective is to write elegant, clean, strictly typed, production-ready PHP 8.2 & Laravel 12 code for a package named 'sjadminpanel'.
Generate ONLY the PHP file contents inside a Markdown code block. No explanations, no introductory text, no comments outside of standard PHP docblocks.
The file should adhere to SOLID principles, use appropriate namespaces like 'SJ\\AdminPanel\\', and apply the Repository or Service Pattern where necessary.`;

    const fullPrompt = `Create a custom ${type} named '${name}' for the sjadminpanel package.
Here is the developer's design requirement: "${prompt}"
Make sure to generate the complete PHP file with the namespace and all required imports.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: fullPrompt,
      config: {
        systemInstruction,
        temperature: 0.2,
      },
    });

    const text = response.text || "";
    // Clean code fences if present
    const cleanCode = text.replace(/^```php\n/, "").replace(/```$/, "").trim();

    res.json({
      success: true,
      code: cleanCode,
      filePath: `src/${type.charAt(0).toUpperCase() + type.slice(1)}s/${name}.php`,
      description: `Custom generated ${type} mapping the developer spec: "${prompt.slice(0, 50)}..."`
    });
  } catch (error: any) {
    console.error("Gemini Code Generator Error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "An unexpected error occurred during AI generation."
    });
  }
});

// Setup dev server or static distribution
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[SJ Admin Studio] Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
