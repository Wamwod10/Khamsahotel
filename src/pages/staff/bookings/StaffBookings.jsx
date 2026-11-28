import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import "./staffbooking.scss";
import StaffAddModal from "../components/StaffAddModal";
import StaffBookingModal from "../components/StaffBookingModal";
import { FaCheckCircle } from "react-icons/fa";
import { adminFetch, clearAdminToken, getAdminToken } from "../staffApi";
import { loadAllStaffBookings } from "./loadAllStaffBookings.js";
import { groupStaffBookingRows } from "./groupStaffBookingRows.js";

// Bron vaqti mehmonxona joylashgan hududning soati bilan chiqishi kerak.
const hotelTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Tashkent",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function formatHotelTime(value) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : hotelTimeFormatter.format(date);
}


const StaffBookings = () => {
  const navigate = useNavigate();
  const [openAdd, setOpenAdd] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  /* ================= LOAD ================= */
  const fetchBookings = async () => {
    try {
      setLoading(true);

      const items = await loadAllStaffBookings(adminFetch);
      const mapped = items.map((b) => ({
          id: b.id,
          transactionId: b.transaction_id || null,
          status: b.status || "unknown",
          firstName: b.first_name || "",
          lastName: b.last_name || "",
          phone: b.phone || "",
          email: b.email || "",
          date: b.check_in ? b.check_in.split("T")[0] : "",
          // TIMESTAMPTZ is authoritative. Older rows may have only check_in_time.
          time: b.check_in_at ? formatHotelTime(b.check_in_at) : (b.check_in_time || ""),
          room: b.rooms,
          duration: b.duration ? `${b.duration} soat` : "-",
          price: b.price || 0,
          createdAt: b.created_at,
        }));

      setBookings(groupStaffBookingRows(mapped));
    } catch (e) {
      if (e?.status === 401 || String(e?.message || "").includes("Unauthorized")) {
        clearAdminToken();
        navigate("/admin", { replace: true });
        return;
      }
      console.error("Fetch error:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!getAdminToken()) {
      navigate("/admin", { replace: true });
      return;
    }
    fetchBookings();
  }, [navigate]);

  /* ================= ADD ================= */
  const handleAdd = async (payload) => {
    const res = await adminFetch(`/api/checkins/full`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.ok) throw new Error(data?.error || "Add booking failed");
    await fetchBookings();
  };

  /* ================= DELETE ================= */
  const handleDelete = async (id) => {
    try {
      const res = await adminFetch(`/api/checkins/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || "Delete booking failed");
      }

      setSelectedBooking(null);
      fetchBookings();
    } catch (e) {
      console.error("Delete error:", e);
    }
  };

  /* ================= SORT ================= */
  const sortedBookings = useMemo(() => {
    return [...bookings].sort((a, b) => {
      const A = new Date(`${a.date}T${a.time || "00:00"}`);
      const B = new Date(`${b.date}T${b.time || "00:00"}`);
      return B - A;
    });
  }, [bookings]);

  /* ================= FORMAT ================= */
  const formatDate = (date, time) => {
    if (!date) return "-";
    return `${date}${time ? ` (${time})` : ""}`;
  };

  return (
    <div className="sb">
      <div className="container">
        {/* HEADER */}
        <div className="sb-top">
          <div>
            <h1>Bookings</h1>
            <p>Khamsa Hotel bronlar ro‘yxati</p>
          </div>

          <button onClick={() => setOpenAdd(true)}>+ Yangi bron</button>
        </div>

        {/* CONTENT */}
        {loading ? (
          <div className="sb-empty">Yuklanmoqda...</div>
        ) : sortedBookings.length === 0 ? (
          <div className="sb-empty">Hozircha bronlar yo‘q</div>
        ) : (
          sortedBookings.map((b, i) => (
            <div className="sb-row" key={b.id}>
              <div className="sb-strip"></div>

              <div className="sb-card">
                {/* TOP */}
                <div className="sb-card__top">
                  <div className="user">
                    <span className="num">{i + 1}</span>

                    <div>
                      <h3>
                        {b.firstName} {b.lastName}
                      </h3>
                      <p>{b.phone}</p>
                    </div>
                  </div>

                  <button
                    className="menu"
                    onClick={() => setSelectedBooking(b)}
                  >
                    ⋮
                  </button>
                </div>

                {/* DATE */}
                <div className="sb-card__date">
                  <span>📅</span>
                  <h2>{formatDate(b.date, b.time)}</h2>
                </div>

                {/* INFO */}
                <div className="sb-card__chips">
                  <div className="chip">🛏 {b.roomCount > 1 ? `${b.room} ×${b.roomCount}` : b.room}</div>
                  <div className="chip">⏱ {b.duration}</div>
                </div>

                {/* STATUS */}
                <div className="sb-card__status">
                  {b.status === "paid" ? <FaCheckCircle /> : <span aria-hidden="true">⏳</span>}
                  <span>{b.status === "paid" ? "To‘lov tasdiqlangan" : b.status === "pending" ? "To‘lov kutilmoqda" : b.status === "failed" ? "To‘lov amalga oshmagan" : "Bron holati noma’lum"}</span>
                </div>

                {/* PRICE */}
                <div className="sb-card__price">
                  <span>💶 Price</span>
                  <h1>{b.price}€</h1>
                  {b.roomCount > 1 && <small style={{display:"block",fontSize:12,color:"#65707e"}}>{b.roomCount} ta xona · har biri {(b.price / b.roomCount).toFixed(2)}€</small>}
                </div>
              </div>
            </div>
          ))
        )}

        {/* MODALS */}
        <StaffAddModal
          isOpen={openAdd}
          onClose={() => setOpenAdd(false)}
          onAdd={handleAdd}
        />

        <StaffBookingModal
          booking={selectedBooking}
          onClose={() => setSelectedBooking(null)}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
};

export default StaffBookings;
