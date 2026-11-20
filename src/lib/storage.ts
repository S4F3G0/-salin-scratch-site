import { mkdir, writeFile, readFile } from "fs/promises";
import path from "path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { prisma } from "./prisma";

const UPLOAD_DIR = path.join(process.cwd(), "uploads");
const MAX_SIZE = 25 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set([
  ".sb3",
  ".pdf",
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".webp",
  ".mp4",
  ".zip",
  ".txt",
  ".md",
]);

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabaseBucket = process.env.SUPABASE_BUCKET || "uploads";

let supabase: SupabaseClient | null = null;

function getSupabase(): SupabaseClient | null {
  if (!supabaseUrl || !supabaseServiceKey) return null;
  if (!supabase) {
    supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false },
    });
  }
  return supabase;
}

export type SavedUpload = {
  id: string;
  filename: string;
  storedName: string;
  mimeType: string;
  size: number;
};

export function getUploadPath(storedName: string) {
  return path.join(UPLOAD_DIR, storedName);
}

export async function saveUpload(
  file: File,
  kind: string,
  uploaderId?: string | null
): Promise<SavedUpload> {
  if (file.size > MAX_SIZE) throw new Error("Файл слишком большой (максимум 25 МБ)");

  const originalName = file.name || "file";
  const ext = path.extname(originalName).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    throw new Error(`Недопустимый тип файла: ${ext || "без расширения"}`);
  }

  const id = crypto.randomUUID();
  const storedName = `${kind}-${id}${ext}`;
  const mimeType = file.type || "application/octet-stream";
  const buffer = Buffer.from(await file.arrayBuffer());
  const client = getSupabase();

  if (client) {
    const { error } = await client.storage.from(supabaseBucket).upload(storedName, buffer, {
      contentType: mimeType,
      upsert: false,
    });
    if (error) throw new Error(`Не удалось загрузить файл: ${error.message}`);
  } else {
    await mkdir(UPLOAD_DIR, { recursive: true });
    await writeFile(getUploadPath(storedName), buffer);
  }

  const saved = await prisma.mediaFile.create({
    data: {
      filename: originalName,
      storedName,
      mimeType,
      size: file.size,
      kind,
      uploaderId: uploaderId || null,
    },
  });

  return {
    id: saved.id,
    filename: saved.filename,
    storedName: saved.storedName,
    mimeType: saved.mimeType,
    size: saved.size,
  };
}

export async function readUpload(storedName: string) {
  const client = getSupabase();
  if (client) {
    const { data, error } = await client.storage.from(supabaseBucket).download(storedName);
    if (error || !data) throw new Error(error?.message || "Файл не найден");
    return Buffer.from(await data.arrayBuffer());
  }
  return readFile(getUploadPath(storedName));
}
