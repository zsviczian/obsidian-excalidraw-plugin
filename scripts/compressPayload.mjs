/** Build-only compression for the synchronous Pako inflater in main.js. */
import { execFileSync } from "node:child_process";
import { isAbsolute } from "node:path";
import { gunzipSync } from "node:zlib";
import sevenZip from "7zip-bin-full";

/** Encode UTF-8 source or binary data as a deterministic, verified gzip stream. */
export function compressPayload(input) {
  // Use the static Linux build on both glibc and musl. The package can also
  // return a bare command name, which would silently select a system binary.
  const executable =
    process.platform === "linux" ? sevenZip.path7zzs : sevenZip.path7z;
  if (!isAbsolute(executable)) {
    throw new Error("Unset USE_SYSTEM_7Z to use the pinned build compressor.");
  }
  const bytes = Buffer.from(input);
  const compressed = execFileSync(
    executable,
    ["a", "-an", "-tgzip", "-si", "-so", "-mx=9", "-mtm=off"],
    { input: bytes, maxBuffer: bytes.length * 2 + 65536, windowsHide: true },
  );
  // Require a plain gzip header without filenames, timestamps or a header
  // checksum, then normalize the OS byte to "unknown" on every build host.
  if (
    compressed.length < 20 ||
    compressed.readUInt32BE(0) !== 0x1f8b0800 ||
    compressed.readUInt32LE(4) !== 0
  ) {
    throw new Error("Unexpected gzip header from the build compressor.");
  }
  compressed[9] = 255;
  if (!gunzipSync(compressed).equals(bytes)) {
    throw new Error("Compressed payload did not round-trip.");
  }
  return compressed.toString("base64");
}
