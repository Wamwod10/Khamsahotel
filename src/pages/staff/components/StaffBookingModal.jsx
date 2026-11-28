import React, { useEffect } from "react";
import "./staff.scss";

const StaffBookingModal = ({ booking, onClose, onDelete }) => {
  // 🔒 BODY SCROLL LOCK
  useEffect(() => {
    if (!booking) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = prev || "auto";
    };
  }, [booking]);

  // ESC bilan yopish
  useEffect(() => {
    if (!booking) return undefined;
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [booking, onClose]);

  if (!booking) return null;

  /* 🔥 DATE FORMAT */
  const formatDateTime = (d) => {
    if (!d) return "-";
    const date = new Date(d);
    if (isNaN(date)) return d;

    return `${date.toLocaleDateString("en-GB", { timeZone: "Asia/Tashkent" })} ${date.toLocaleTimeString("en-GB", {
      timeZone: "Asia/Tashkent",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })}`;
  };

  return (
    <div className="staff-detail">
      <div className="staff-detail__overlay" onClick={onClose}></div>

      <div className="staff-detail__content">
        <h2>Bron tafsiloti</h2>

        <div className="staff-detail__info">
          <p>
            👤 <b>Ism:</b> {booking.firstName} {booking.lastName}
          </p>
          <p>
            📧 <b>Email:</b> {booking.email || "-"}
          </p>
          <p>
            📞 <b>Telefon:</b> {booking.phone}
          </p>

          <hr />

          <p>
            🗓️ <b>Bron vaqti:</b> {formatDateTime(booking.createdAt)}
          </p>
          <p>
            📅 <b>Kirish sanasi:</b> {booking.date}
          </p>
          <p>
            ⏰ <b>Kirish vaqti:</b> {booking.time || "-"}
          </p>
          <p>
            🛏️ <b>Xona:</b> {booking.room} {booking.roomCount > 1 ? `×${booking.roomCount}` : ""}
          </p>
          <p>
            📆 <b>Davomiylik:</b> {booking.duration}
          </p>
          <p>
            💶 <b>{booking.roomCount > 1 ? "Jami narx" : "Narx"}:</b> {booking.price}€
          </p>
          {booking.roomCount > 1 && (
            <div style={{background:"#fff9f1",border:"1px solid #f2dbb8",borderRadius:10,padding:12,marginTop:12,fontSize:13}}>
              <strong>{booking.roomCount} ta alohida xona bron qilingan</strong>
              <div style={{display:"grid",gap:5,marginTop:7}}>
                {booking.roomRows.map((row, index) => (
                  <span key={row.id}>Xona {index + 1} · bron #{row.id} · {row.price}€</span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="staff-detail__actions">
          {booking.roomCount > 1 && <p style={{fontSize:12,color:"#8e661c"}}>Bir nechta xonali to‘langan bronni shu oynadan yakka yozuv sifatida o‘chirib bo‘lmaydi.</p>}
          <button
            className="delete"
            disabled={booking.roomCount > 1}
            onClick={() => {
              onDelete(booking.id);
              onClose();
            }}
          >
            O‘chirish
          </button>

          <button onClick={onClose}>Yopish</button>
        </div>
      </div>
    </div>
  );
};

export default StaffBookingModal;
