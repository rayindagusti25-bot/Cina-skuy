import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown, MapPin, Menu, Minus, Plus } from 'lucide-react';
import './home.css';

const TAX = 0.1;
const MAX_NIGHTS = 30;

// Tanggal dihitung di zona lokal supaya tidak bergeser sehari (toISOString memakai UTC).
const toInput = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = (value, n) => {
  const [y, m, d] = value.split('-').map(Number);
  return toInput(new Date(y, m - 1, d + n));
};
const longDate = (value) => {
  const [y, m, d] = value.split('-').map(Number);
  return new Intl.DateTimeFormat('id-ID', { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(y, m - 1, d));
};

const FAQ = [
  {
    q: 'Bisa bayar pakai apa saja?',
    a: 'QRIS, transfer bank (BCA, Mandiri, BNI, BRI), atau tunai di resepsionis saat check-in.',
  },
  {
    q: 'Apakah harganya sudah termasuk pajak?',
    a: 'Harga di daftar kamar belum termasuk pajak 10%. Total di formulir pemesanan sudah termasuk pajak, jadi itu yang kamu bayar.',
  },
  {
    q: 'Di mana melihat pesanan saya?',
    a: 'Buka Riwayat. Kode pesanan dan status pembayarannya ada di sana.',
  },
];

function Booker({ rooms, checkIn, checkOut, nights, onDates, onBook, formatRp }) {
  const today = toInput(new Date());
  const [index, setIndex] = useState(Math.min(1, rooms.length - 1));
  const [start, setStart] = useState(checkIn || addDays(today, 1));
  const [stay, setStay] = useState(checkIn && checkOut && nights > 0 ? nights : 2);
  const room = rooms[index];
  const total = Math.round(room.price * stay * (1 + TAX));

  const submit = (e) => {
    e.preventDefault();
    onDates(start, addDays(start, stay));
    onBook(room);
  };

  return (
    <div className="ns-hero-grid">
      <div className="ns-stage">
        {rooms.map((r, i) => (
          <img
            key={r.id}
            src={r.image.replace('w=800', 'w=1400')}
            alt={i === index ? `Kamar ${r.name}` : ''}
            aria-hidden={i !== index}
            data-active={i === index}
          />
        ))}
        <p className="ns-stage-caption">
          {room.name}
          <span>{room.bed}, {room.size}</span>
        </p>
      </div>

      <form className="ns-booker" onSubmit={submit}>
        <fieldset className="ns-segment" style={{ '--count': rooms.length }}>
          <legend>Tipe kamar</legend>
          <div className="ns-segment-track">
            <span className="ns-segment-thumb" style={{ transform: `translateX(${index * 100}%)` }} />
            {rooms.map((r, i) => (
              <label key={r.id}>
                <input type="radio" name="tipe" checked={i === index} onChange={() => setIndex(i)} />
                <span>{r.type}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <label className="ns-field">
          <span>Check-in</span>
          <input
            type="date"
            required
            min={today}
            value={start}
            onChange={(e) => e.target.value && setStart(e.target.value)}
          />
        </label>

        <div className="ns-field">
          <span id="ns-stay">Lama menginap</span>
          <div className="ns-stepper" role="group" aria-labelledby="ns-stay">
            <button type="button" aria-label="Kurangi satu malam" disabled={stay <= 1} onClick={() => setStay(stay - 1)}>
              <Minus size={18} />
            </button>
            <output aria-live="polite">{stay} malam</output>
            <button type="button" aria-label="Tambah satu malam" disabled={stay >= MAX_NIGHTS} onClick={() => setStay(stay + 1)}>
              <Plus size={18} />
            </button>
          </div>
        </div>

        <div className="ns-total">
          <p>
            Total, termasuk pajak 10%
            <span>Check-out {longDate(addDays(start, stay))}</span>
          </p>
          <strong key={total}>{formatRp(total)}</strong>
        </div>

        <button type="submit" className="ns-btn ns-btn-primary">
          Pesan {room.name}
          <ArrowRight size={18} />
        </button>
      </form>
    </div>
  );
}

function Stories({ items }) {
  const rail = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const sync = () => {
    const el = rail.current;
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
  };
  const move = (dir) => {
    const el = rail.current;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: dir * el.firstElementChild.offsetWidth, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <section id="testimoni" className="ns-section">
      <div className="ns-section-head">
        <h2>Kamar nyaman, cerita berkesan</h2>
        <div className="ns-arrows">
          <button type="button" aria-label="Cerita sebelumnya" disabled={edge.start} onClick={() => move(-1)}><ArrowLeft size={18} /></button>
          <button type="button" aria-label="Cerita berikutnya" disabled={edge.end} onClick={() => move(1)}><ArrowRight size={18} /></button>
        </div>
      </div>
      <div className="ns-rail" ref={rail} onScroll={sync} tabIndex={0} role="region" aria-label="Cerita tamu">
        {items.map((t) => (
          <figure key={t.name}>
            <blockquote>{t.quote}</blockquote>
            <figcaption>
              <img src={t.avatar} alt="" loading="lazy" />
              <span>{t.name}<small>{t.detail.replace(' • ', ', ')}</small></span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export default function HomePage({
  rooms, roomsError, testimonials, destinations, formatRp,
  checkIn, checkOut, nights, onDates, openRoom, openMenu, openHistory,
}) {
  return (
    <div className="ns-home">
      <header className="ns-header">
        <span className="ns-logo">NusaStay</span>
        <nav aria-label="Navigasi utama">
          <a href="#kamar">Kamar</a>
          <a href="#destinasi">Destinasi</a>
          <a href="#testimoni">Testimoni</a>
          <button type="button" onClick={openHistory}>Riwayat</button>
        </nav>
        <button type="button" className="ns-icon-btn" aria-label="Buka menu" onClick={openMenu}><Menu size={20} /></button>
      </header>

      <main>
        <section className="ns-hero">
          <h1>Pesan kamar tanpa ribet.</h1>
          <Booker {...{ rooms, checkIn, checkOut, nights, onDates, formatRp }} onBook={openRoom} />
        </section>

        <section id="kamar" className="ns-section">
          <div className="ns-section-head"><h2>Kamar pilihan</h2></div>
          {roomsError && <p className="ns-notice" role="status">Server belum bisa dihubungi, jadi yang tampil adalah data contoh. Muat ulang halaman untuk mencoba lagi.</p>}
          <div className="ns-rooms" data-count={rooms.length}>
            {[...rooms].reverse().map((room) => (
              <button type="button" key={room.id} className="ns-room" onClick={() => openRoom(room)}>
                <span className="ns-room-photo"><img src={room.image.replace('w=800', 'w=1200')} alt={`Kamar ${room.name}`} loading="lazy" /></span>
                <span className="ns-room-info">
                  <span className="ns-room-name">{room.name}</span>
                  <span className="ns-room-spec">{room.bed}, {room.size}</span>
                  <span className="ns-room-price">{formatRp(room.price)}<small> / malam</small></span>
                </span>
              </button>
            ))}
          </div>
        </section>

        <section id="destinasi" className="ns-section">
          <div className="ns-section-head"><h2>Destinasi kami</h2></div>
          <ul className="ns-places">
            {destinations.map((d) => (
              <li key={d.name}>
                <img src={d.img} alt="" loading="lazy" />
                <p><MapPin size={18} aria-hidden="true" /><span>{d.name}<small>{d.sub}</small></span></p>
              </li>
            ))}
          </ul>
        </section>

        <Stories items={testimonials} />

        <section className="ns-section ns-faq">
          <h2>Sebelum memesan</h2>
          <div>
            {FAQ.map((f) => (
              <details key={f.q} name="faq">
                <summary>{f.q}<ChevronDown size={20} aria-hidden="true" /></summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="ns-footer">
        <p className="ns-footer-line">Siap untuk pengalaman menginap berikutnya?</p>
        <a href="#kamar" className="ns-btn ns-btn-light">Lihat kamar</a>
        <div><span>© 2026 NusaStay</span><span>Kediri, Jawa Timur</span></div>
      </footer>
    </div>
  );
}
