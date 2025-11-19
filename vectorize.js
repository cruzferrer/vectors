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
// Buscamos archivos .md en la raíz del repo `vectors` y en la carpeta `principios`
const ROOT_DIR = process.cwd();
const PRINCIPIOS_DIR = path.join(ROOT_DIR, "principios");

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

  // Recolectar archivos .md tanto en la raíz como en la carpeta principios
  let files = [];

  try {
    const rootFiles = fs.readdirSync(ROOT_DIR).filter((f) => f.endsWith(".md"));

    const principiosFiles = fs.existsSync(PRINCIPIOS_DIR)
      ? fs.readdirSync(PRINCIPIOS_DIR).filter((f) => f.endsWith(".md"))
      : [];

    // Normalizar rutas: para archivos en principios prefijar la ruta
    files = [
      ...rootFiles.map((f) => ({ name: f, filePath: path.join(ROOT_DIR, f) })),
      ...principiosFiles.map((f) => ({
        name: f,
        filePath: path.join(PRINCIPIOS_DIR, f),
      })),
    ];
  } catch (err) {
    console.error(
      "ERROR: No se pudieron listar los archivos de conocimiento.",
      err.message
    );
    return;
  }

  for (const file of files) {
    const content = fs.readFileSync(file.filePath, "utf8");

    console.log(`\nProcesando archivo: ${file.name}`);

    const embedding = await getEmbeddings(content);

    if (!embedding) {
      console.log(`Saltando ${file.name} debido a error en la API.`);
      continue;
    }

    const { error } = await supabase.from("documentos_conocimiento").insert({
      contenido: content,
      embedding: embedding,
    });

    if (error) {
      console.error(`ERROR al insertar ${file.name}:`, error.message);
    } else {
      console.log(`✅ Éxito al importar y vectorizar: ${file.name}`);
    }
  }

  console.log("\nProceso de vectorización finalizado.");
}

importKnowledge();
