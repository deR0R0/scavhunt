import { readFileSync } from "fs";
import { join } from "path";
import { gunzipSync } from "zlib";

const lookup = gunzipSync(
    readFileSync(join(process.cwd(), "data", "rngdle-ep-table.bin.gz"))
);

export function getEP(n: number) {
    return lookup.readUInt32LE(n * 4);
}