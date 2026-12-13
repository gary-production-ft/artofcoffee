import { NextRequest, NextResponse } from "next/server";

export interface ReservationPayload {
  name: string;
  date: string;
  time: string;
  guests: number;
  notes?: string;
}

export interface ReservationRecord extends ReservationPayload {
  id: string;
  createdAt: string;
  status: "confirmed";
}

/**
 * Repository interface designed for drop-in PostgreSQL replacement
 * (e.g., Prisma / Drizzle / pg Pool) in production.
 */
interface ReservationRepository {
  create(payload: ReservationPayload): Promise<ReservationRecord>;
  list(): Promise<ReservationRecord[]>;
}

const memoryStore: ReservationRecord[] = [];

const inMemoryRepository: ReservationRepository = {
  async create(payload) {
    const record: ReservationRecord = {
      id: `RES-${Date.now().toString(36).toUpperCase()}`,
      name: payload.name,
      date: payload.date,
      time: payload.time,
      guests: payload.guests,
      notes: payload.notes ?? "",
      createdAt: new Date().toISOString(),
      status: "confirmed",
    };
    memoryStore.push(record);
    return record;
  },
  async list() {
    return memoryStore;
  },
};

function validateReservation(body: unknown): {
  valid: boolean;
  errors: Record<string, string>;
  data?: ReservationPayload;
} {
  const errors: Record<string, string> = {};
  if (!body || typeof body !== "object") {
    return { valid: false, errors: { form: "Invalid request payload." } };
  }

  const raw = body as Record<string, unknown>;
  const name = typeof raw.name === "string" ? raw.name.trim() : "";
  const date = typeof raw.date === "string" ? raw.date.trim() : "";
  const time = typeof raw.time === "string" ? raw.time.trim() : "";
  const guestsNum = Number(raw.guests);
  const notes = typeof raw.notes === "string" ? raw.notes.trim().slice(0, 400) : "";

  if (name.length < 2) {
    errors.name = "Please enter your name (at least 2 characters).";
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    errors.date = "Please choose a valid date.";
  }
  if (!time) {
    errors.time = "Please select a preferred time.";
  }
  if (!Number.isInteger(guestsNum) || guestsNum < 1 || guestsNum > 12) {
    errors.guests = "Guest count must be between 1 and 12.";
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    data: { name, date, time, guests: guestsNum, notes },
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = validateReservation(body);

    if (!validation.valid || !validation.data) {
      return NextResponse.json(
        { ok: false, errors: validation.errors },
        { status: 400 }
      );
    }

    const record = await inMemoryRepository.create(validation.data);

    return NextResponse.json(
      {
        ok: true,
        reservation: record,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, errors: { form: "Unable to process reservation." } },
      { status: 500 }
    );
  }
}

export async function GET() {
  const items = await inMemoryRepository.list();
  return NextResponse.json({ ok: true, count: items.length });
}
