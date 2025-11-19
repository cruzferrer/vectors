import "dotenv/config";

import * as fs from "fs";
import * as path from "path";

// Importar el cliente de OpenAI ---
import OpenAI from "openai";
import { createClient } from "@supabase/supabase-js";

// Configuración usando process.env ---
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

// Verificación de claves
if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY || !OPENAI_API_KEY) {
  console.error(
    "ERROR: Las variables de entorno de Supabase u OpenAI no están configuradas."
  );
  throw new Error("Claves no configuradas.");
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);
//Inicializar el cliente de OpenAI ---
const openai = new OpenAI({ apiKey: OPENAI_API_KEY });

// Usamos el modelo de embedding recomendado por OpenAI
const MODEL_NAME = "text-embedding-ada-002";
const KNOWLEDGE_DIR = path.join(process.cwd(), "principios"); // Usamos process.cwd() para la ruta

// ----------------------------------------------------
// 1. FUNCIÓN PRINCIPAL DE VECTORIZACIÓN (CON OPENAI)
// ----------------------------------------------------
async function getEmbeddings(text) {
  try {
    const response = await openai.embeddings.create({
      model: MODEL_NAME,
      input: text,
    });

    // La respuesta de OpenAI contiene un array de embeddings
    if (response.data && response.data.length > 0) {
      return response.data[0].embedding;
    } else {
      console.error(
        "API Error: No se pudo obtener el embedding de la respuesta."
      );
      return null;
    }
  } catch (e) {
    console.error("Error generando embedding con OpenAI:", e.message);
    return null;
  }
}

// ----------------------------------------------------
// 2. FUNCIÓN DE IMPORTACIÓN A SUPABASE (RESTO DEL CÓDIGO)
// ----------------------------------------------------
async function importKnowledge() {
  console.log("Iniciando vectorización e importación de conocimiento...");

  let files;
  try {
    files = fs
      .readdirSync(KNOWLEDGE_DIR)
      .filter((file) => file.endsWith(".md"));
  } catch (err) {
    console.error(
      `ERROR: No se pudo leer el directorio '${KNOWLEDGE_DIR}'. Asegúrate de que existe.`
    );
    return;
  }

  for (const file of files) {
    const filePath = path.join(KNOWLEDGE_DIR, file);
    const content = fs.readFileSync(filePath, "utf8");

    console.log(`\nProcesando archivo: ${file}`);

    const embedding = await getEmbeddings(content);

    if (!embedding) {
      console.log(`Saltando ${file} debido a error en la API.`);
      continue;
    }

    const { error } = await supabase.from("documentos_conocimiento").insert({
      contenido: content,
      embedding: embedding,
    });

    if (error) {
      console.error(`ERROR al insertar ${file}:`, error.message);
    } else {
      console.log(`✅ Éxito al importar y vectorizar: ${file}`);
    }
  }

  console.log("\nProceso de vectorización finalizado.");
}

importKnowledge();
