import {
  inferHamgamKind,
  isValidHamgamValues,
  type HamgamNewRecord,
  type HamgamRecordData,
  type HamgamRecordKind,
} from "@domain/hamgam/HamgamModels";
import { appDatabase } from "../database/AppDatabase";
import { hamdelPayloadCodec } from "../hamdel/HamdelPayloadCodec";

/** DexieHamgamRepository - persists pregnancy/newborn ("Hamgam") records for one profile at a time. */
export class DexieHamgamRepository {
  public async listByProfile(profileId: string): Promise<HamgamRecordData[]> {
    const records = await appDatabase.hamgamRecords.where("profileId").equals(profileId).toArray();
    const decoded = await Promise.all(records.map((record) => this.toData(record)));
    return decoded.filter((record): record is HamgamRecordData => record !== null);
  }

  public async save(profileId: string, input: HamgamNewRecord, existingId?: string): Promise<HamgamRecordData> {
    const nowIso = new Date().toISOString();
    const existing = existingId ? await appDatabase.hamgamRecords.get(existingId) : undefined;
    const data: HamgamRecordData = {
      id: existingId ?? crypto.randomUUID(),
      profileId,
      kind: input.kind,
      dateIso: input.dateIso,
      values: input.values,
      createdAtIso: existing?.createdAtIso ?? nowIso,
      updatedAtIso: nowIso,
    };
    await appDatabase.hamgamRecords.put({
      id: data.id,
      profileId,
      kind: data.kind,
      dateIso: data.dateIso,
      payload: await hamdelPayloadCodec.encode(data.values),
      createdAtIso: data.createdAtIso,
      updatedAtIso: data.updatedAtIso,
    });
    return data;
  }

  public async delete(id: string): Promise<void> {
    await appDatabase.hamgamRecords.delete(id);
  }

  public async clearForProfile(profileId: string): Promise<void> {
    await appDatabase.hamgamRecords.where("profileId").equals(profileId).delete();
  }

  private async toData(record: {
    id: string;
    profileId: string;
    kind: string;
    dateIso: string | null;
    payload: string;
    createdAtIso: string;
    updatedAtIso: string;
  }): Promise<HamgamRecordData | null> {
    const kind: HamgamRecordKind | null = inferHamgamKind(record.kind);
    if (!kind) return null;
    try {
      const values = await hamdelPayloadCodec.decode(record.payload);
      if (!isValidHamgamValues(kind, values)) return null;
      return {
        id: record.id,
        profileId: record.profileId,
        kind,
        dateIso: record.dateIso,
        values,
        createdAtIso: record.createdAtIso,
        updatedAtIso: record.updatedAtIso,
      };
    } catch {
      return null;
    }
  }
}
