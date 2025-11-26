import FileTemp from "../common/class/FileTemp";
import ffmpeg from "fluent-ffmpeg";
import { readFileSync, writeFileSync } from "fs";

export async function convertFile(
  inputBuffer: Buffer,
  from: string,
  to: string,
  options?: { noAudio?: boolean; bitrate?: string; preset?: string; maxrate?: string; bufsize?: string }
): Promise<{ convertedFile: Buffer } | { stderr: string }> {
  const tempInput = new FileTemp(from || "input");
  const tempOutput = new FileTemp(to || "out");
  writeFileSync(tempInput.filePath, inputBuffer);

  return new Promise((resolve) => {
    const preset = options?.preset || "veryfast";
    const command = ffmpeg(tempInput.filePath)
      .inputFormat(from)
      .output(tempOutput.filePath)
      .videoCodec("libx264")
      .addOption("-preset", preset);

    if (options?.bitrate) {
      command.videoBitrate(options.bitrate);
    }

    if (options?.maxrate) {
      command.addOption("-maxrate", options.maxrate);
    }

    if (options?.bufsize) {
      command.addOption("-bufsize", options.bufsize);
    }

    if (!options?.noAudio) {
      command.audioCodec("aac");
    } else {
      command.noAudio();
    }

    command
      .on("error", (err: Error) => {
        tempInput.cleanFileOnTmpFolder();
        tempOutput.cleanFileOnTmpFolder();
        resolve({ stderr: err.message });
      })
      .on("end", () => {
        try {
          const outputBuffer = readFileSync(tempOutput.filePath);
          resolve({ convertedFile: outputBuffer });
        } finally {
          tempInput.cleanFileOnTmpFolder();
          tempOutput.cleanFileOnTmpFolder();
        }
      })
      .run();
  });
}
