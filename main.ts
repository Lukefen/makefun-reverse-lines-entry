// First to pass: reverse the lines of a file.
//
// Reads the file named by the first command-line argument and writes
// its lines to standard output in reverse order. Work is done on raw
// bytes split at the newline byte (U+000A), so every line keeps its
// exact characters, carriage returns included. An empty input
// produces empty output; otherwise the output ends with one newline.

import { readFileSync } from "node:fs";

const NEWLINE = 0x0a;

function reverseLines(data: Buffer): Buffer {
  if (data.length === 0) {
    return data;
  }
  const lines: Buffer[] = [];
  let start = 0;
  for (let i = 0; i < data.length; i++) {
    if (data[i] === NEWLINE) {
      lines.push(data.subarray(start, i));
      start = i + 1;
    }
  }
  // A final newline terminates the last line instead of starting a
  // new empty one, so only a non-empty tail is a line of its own.
  if (start < data.length) {
    lines.push(data.subarray(start));
  }
  lines.reverse();
  // One concat for the whole output: at the 64 MiB input cap this is
  // a single allocation pass instead of a write per line.
  const parts: Buffer[] = [];
  for (const line of lines) {
    parts.push(line, Buffer.from([NEWLINE]));
  }
  return Buffer.concat(parts);
}

const inputPath = process.argv[2];
if (inputPath === undefined) {
  throw new Error("usage: node main.ts <input-file>");
}
process.stdout.write(reverseLines(readFileSync(inputPath)));
