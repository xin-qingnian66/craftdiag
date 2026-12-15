export type ModLoaderTarget = "fabric" | "neoforge" | "forge";

export interface ParsedWorldInfo {
  levelName: string;
  mcVersion: string;
  dataVersion: number | null;
  serverBrands: string[];
  detectedLoader: ModLoaderTarget;
  isVanillaWorld: boolean;
  datapackCount: number;
}

// Minecraft NBT Tag IDs
const TAG_END = 0;
const TAG_BYTE = 1;
const TAG_SHORT = 2;
const TAG_INT = 3;
const TAG_LONG = 4;
const TAG_FLOAT = 5;
const TAG_DOUBLE = 6;
const TAG_BYTE_ARRAY = 7;
const TAG_STRING = 8;
const TAG_LIST = 9;
const TAG_COMPOUND = 10;
const TAG_INT_ARRAY = 11;
const TAG_LONG_ARRAY = 12;

class NbtReader {
  private view: DataView;
  private bytes: Uint8Array;
  private offset = 0;
  private decoder = new TextDecoder("utf-8");

  constructor(buffer: ArrayBuffer) {
    this.view = new DataView(buffer);
    this.bytes = new Uint8Array(buffer);
  }

  readByte(): number {
    const v = this.view.getInt8(this.offset);
    this.offset += 1;
    return v;
  }

  readUShort(): number {
    const v = this.view.getUint16(this.offset, false);
    this.offset += 2;
    return v;
  }

  readShort(): number {
    const v = this.view.getInt16(this.offset, false);
    this.offset += 2;
    return v;
  }

  readInt(): number {
    const v = this.view.getInt32(this.offset, false);
    this.offset += 4;
    return v;
  }

  readString(): string {
    const len = this.readUShort();
    const slice = this.bytes.subarray(this.offset, this.offset + len);
    this.offset += len;
    return this.decoder.decode(slice);
  }

  skip(n: number) {
    this.offset += n;
  }

  readPayload(tagType: number): unknown {
    switch (tagType) {
      case TAG_BYTE:
        return this.readByte();
      case TAG_SHORT:
        return this.readShort();
      case TAG_INT:
        return this.readInt();
      case TAG_LONG:
        this.skip(8);
        return null;
      case TAG_FLOAT:
        this.skip(4);
        return null;
      case TAG_DOUBLE:
        this.skip(8);
        return null;
      case TAG_BYTE_ARRAY: {
        const len = this.readInt();
        this.skip(len);
        return null;
      }
      case TAG_STRING:
        return this.readString();
      case TAG_LIST: {
        const itemType = this.readByte();
        const len = this.readInt();
        const arr: unknown[] = [];
        for (let i = 0; i < len; i++) {
          const val = this.readPayload(itemType);
          if (itemType === TAG_STRING && typeof val === "string") {
            arr.push(val);
          }
        }
        return arr;
      }
      case TAG_COMPOUND: {
        const obj: Record<string, unknown> = {};
        while (this.offset < this.bytes.length) {
          const type = this.readByte();
          if (type === TAG_END) break;
          const name = this.readString();
          obj[name] = this.readPayload(type);
        }
        return obj;
      }
      case TAG_INT_ARRAY: {
        const len = this.readInt();
        this.skip(len * 4);
        return null;
      }
      case TAG_LONG_ARRAY: {
        const len = this.readInt();
        this.skip(len * 8);
        return null;
      }
      default:
        throw new Error(`Unsupported NBT tag type: ${tagType}`);
    }
  }

  parseRoot(): Record<string, unknown> {
    const rootType = this.readByte();
    if (rootType !== TAG_COMPOUND) {
      throw new Error("Invalid level.dat: root tag is not TAG_Compound");
    }
    this.readString(); // root name (usually empty)
    return this.readPayload(TAG_COMPOUND) as Record<string, unknown>;
  }
}

async function maybeGunzip(rawBuffer: ArrayBuffer): Promise<ArrayBuffer> {
  const bytes = new Uint8Array(rawBuffer);
  // Check GZip magic bytes 0x1F 0x8B
  if (bytes.length >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b) {
    const stream = new Blob([rawBuffer])
      .stream()
      .pipeThrough(new DecompressionStream("gzip"));
    return await new Response(stream).arrayBuffer();
  }
  return rawBuffer;
}

export async function parseLevelDatBuffer(
  rawBuffer: ArrayBuffer
): Promise<ParsedWorldInfo> {
  const decompressed = await maybeGunzip(rawBuffer);
  const reader = new NbtReader(decompressed);
  const root = reader.parseRoot();
  const data = (root.Data as Record<string, unknown>) || root;

  const levelName =
    typeof data.LevelName === "string" && data.LevelName.trim()
      ? data.LevelName.trim()
      : "Minecraft World";

  const versionTag = data.Version as Record<string, unknown> | undefined;
  let mcVersion = "1.21.4";
  let dataVersion: number | null = null;

  if (versionTag && typeof versionTag.Name === "string") {
    mcVersion = versionTag.Name.trim();
  }
  if (versionTag && typeof versionTag.Id === "number") {
    dataVersion = versionTag.Id;
  } else if (typeof data.DataVersion === "number") {
    dataVersion = data.DataVersion;
  }

  const rawBrands = Array.isArray(data.ServerBrands)
    ? (data.ServerBrands.filter((b) => typeof b === "string") as string[])
    : [];

  const brandsJoined = rawBrands.join(" ").toLowerCase();
  let detectedLoader: ModLoaderTarget = "fabric";
  let isVanillaWorld = true;

  if (brandsJoined.includes("neoforge")) {
    detectedLoader = "neoforge";
    isVanillaWorld = false;
  } else if (brandsJoined.includes("forge")) {
    detectedLoader = "forge";
    isVanillaWorld = false;
  } else if (brandsJoined.includes("fabric") || brandsJoined.includes("quilt")) {
    detectedLoader = "fabric";
    isVanillaWorld = false;
  }

  const dpObj = data.DataPacks as Record<string, unknown> | undefined;
  const enabledPacks = Array.isArray(dpObj?.Enabled) ? dpObj.Enabled : [];

  return {
    levelName,
    mcVersion,
    dataVersion,
    serverBrands: rawBrands.length > 0 ? rawBrands : ["vanilla"],
    detectedLoader,
    isVanillaWorld,
    datapackCount: enabledPacks.length,
  };
}
