import { randomBytes } from "crypto";
import { tmpdir } from "os";
import { join } from "path";
import { unlinkSync } from "fs";

export default class FileTemp {
  public filePath: string;
  constructor(ext: string) {
    const name = randomBytes(16).toString("hex");
    this.filePath = join(tmpdir(), `${name}.${ext}`);
  }
  cleanFileOnTmpFolder() {
    try {
      unlinkSync(this.filePath);
    } catch {
      // ignora erro se já foi removido
    }
  }
}

