import "dotenv/config";

import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

// Importar el cliente de OpenAI ---
import OpenAI from "openai";
import { createClient } from "@supabase/supabase-js";

// Get __dirname in ESM context
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuración usando process.env ---
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

// Verificación de claves
if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY || !OPENAI_API_KEY) {
  console.error(
    "❌ ERROR: Las variables de entorno de Supabase u OpenAI no están configuradas.",
  );
  console.error("Required: SUPABASE_URL, SUPABASE_SERVICE_KEY, OPENAI_API_KEY");
  throw new Error("Missing environment variables.");
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);
const openai = new OpenAI({ apiKey: OPENAI_API_KEY });

// Usar el modelo de embedding recomendado por OpenAI
const MODEL_NAME = "text-embedding-3-small"; // Más rápido y eficiente
const ROOT_DIR = __dirname;
const PRINCIPIOS_DIR = path.join(ROOT_DIR, "principios");

// Statistics tracking
let successCount = 0;
let errorCount = 0;
let skippedCount = 0;

/**
 * Función principal de vectorización con manejo de errores mejorado
 */
async function getEmbeddings(text) {
  if (!text || text.trim().length === 0) {
    console.warn("⚠️ Empty text provided for embedding");
    return null;
  }

  // Truncate if too long (OpenAI limit is ~8192 tokens)
  const maxChars = 5000;
  const truncatedText =
    text.length > maxChars ? text.substring(0, maxChars) + "..." : text;

  try {
    const response = await openai.embeddings.create({
      model: MODEL_NAME,
      input: truncatedText,
    });

    if (response.data && response.data.length > 0) {
      return response.data[0].embedding;
    } else {
      console.error("❌ API Error: No embedding in response");
      return null;
    }
  } catch (error) {
    console.error(
      `❌ Error generating embedding for text (${truncatedText.substring(0, 50)}...):`,
      error.message,
    );
    return null;
  }
}

/**
 * Import files to Supabase with improved error handling
 */
async function importKnowledge() {
  console.log("🚀 Starting vectorization and knowledge import...\n");

  // Recolectar archivos .md tanto en la raíz como en la carpeta principios
  let files = [];

  try {
    const rootFiles = fs.readdirSync(ROOT_DIR).filter((f) => f.endsWith(".md"));

    const principiosFiles = fs.existsSync(PRINCIPIOS_DIR)
      ? fs.readdirSync(PRINCIPIOS_DIR).filter((f) => f.endsWith(".md"))
      : [];

    // Normalizar rutas
    files = [
      ...rootFiles.map((f) => ({
        name: f,
        filePath: path.join(ROOT_DIR, f),
        category: "root",
      })),
      ...principiosFiles.map((f) => ({
        name: f,
        filePath: path.join(PRINCIPIOS_DIR, f),
        category: "principios",
      })),
    ];

    console.log(`📁 Found ${files.length} markdown files:`);
    files.forEach((f) => console.log(`   - ${f.category}/${f.name}`));
    console.log("");
  } catch (err) {
    console.error("❌ ERROR: Could not list knowledge files:", err.message);
    throw err;
  }

  if (files.length === 0) {
    console.warn("⚠️ No markdown files found!");
    return;
  }

  // Process each file
  for (const file of files) {
    try {
      console.log(`\n📄 Processing: ${file.name}`);

      // Read content
      let content;
      try {
        content = fs.readFileSync(file.filePath, "utf8");
      } catch (readErr) {
        console.error(`   ❌ Could not read file:`, readErr.message);
        errorCount++;
        continue;
      }

      if (!content || content.trim().length === 0) {
        console.warn(`   ⚠️ File is empty, skipping`);
        skippedCount++;
        continue;
      }

      // Generate embedding
      const embedding = await getEmbeddings(content);

      if (!embedding) {
        console.warn(`   ⚠️ Failed to generate embedding, skipping`);
        errorCount++;
        continue;
      }

      // Insert into Supabase
      try {
        const { error, data } = await supabase
          .from("documentos_conocimiento")
          .insert({
            filename: file.name,
            category: file.category,
            content: content,
            embedding: embedding,
            created_at: new Date().toISOString(),
          })
          .select();

        if (error) {
          // Check if it's a duplicate error
          if (error.code === "23505") {
            console.log(`   ℹ️ Document already exists, updating...`);
            const { updateError } = await supabase
              .from("documentos_conocimiento")
              .update({
                content: content,
                embedding: embedding,
                updated_at: new Date().toISOString(),
              })
              .eq("filename", file.name);

            if (updateError) {
              throw updateError;
            }
          } else {
            throw error;
          }
        }

        console.log(`   ✅ Successfully imported`);
        successCount++;
      } catch (dbErr) {
        console.error(`   ❌ Database error:`, dbErr.message);
        errorCount++;
      }
    } catch (err) {
      console.error(`   ❌ Unexpected error:`, err.message);
      errorCount++;
    }
  }

  // Summary
  console.log("\n" + "=".repeat(50));
  console.log("📊 VECTORIZATION SUMMARY");
  console.log("=".repeat(50));
  console.log(`✅ Successful: ${successCount}`);
  console.log(`❌ Errors: ${errorCount}`);
  console.log(`⏭️  Skipped: ${skippedCount}`);
  console.log("=".repeat(50) + "\n");

  if (successCount > 0) {
    console.log("🎉 Vectorization completed successfully!");
  } else {
    console.warn("⚠️ No files were successfully processed");
  }
}

// Run the import
importKnowledge().catch((err) => {
  console.error("❌ Fatal error:", err);
  process.exit(1);
});
