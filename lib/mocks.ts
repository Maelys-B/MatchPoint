import { readFile } from "node:fs/promises";
import path from "node:path";

export const USE_MOCKS = process.env.USE_MOCKS === "true";

export async function readMock<T>(fileName: string): Promise<T> {
  const filePath = path.join(process.cwd(), "data", "mocks", fileName);
  const content = await readFile(filePath, "utf8");
  return JSON.parse(content) as T;
}
