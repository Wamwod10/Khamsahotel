/**
 * One payment transaction may create one database row per room.
 * Keep separate date/time/type groups visible to staff without treating
 * the transaction as one room or dropping any individual row.
 */
export function groupStaffBookingRows(rows = []) {
  const groups = new Map();
  for (const row of rows) {
    const transaction = String(row.transactionId || "").trim();
    // Legacy/manual bookings without a transaction must never be merged.
    const key = transaction
      ? JSON.stringify([transaction, row.room || "", row.date || "", row.time || "", row.duration || "", row.status || ""])
      : "single:" + String(row.id);
    let group = groups.get(key);
    if (!group) {
      group = {
        ...row,
        id: transaction ? key : row.id,
        transactionId: transaction || null,
        roomCount: 0,
        roomRows: [],
        price: 0,
      };
      groups.set(key, group);
    }
    group.roomCount += 1;
    group.roomRows.push({ id: row.id, room: row.room, price: Number(row.price) || 0, status: row.status });
    group.price = Math.round((group.price + (Number(row.price) || 0)) * 100) / 100;
  }
  return [...groups.values()];
}
