import { useState } from "react";
import { films } from "../data/siteData";

export default function Films() {
  const [open, setOpen] = useState(null); // default open

  const toggle = (lang) => {
    setOpen((prev) => (prev === lang ? null : lang));
  };

  return (
    <section id="films" className="section">
      <h2 className="section-title">Films</h2>

      {/* FAVOURITES (unchanged) */}
      <h3 className="sub-title">Favourites</h3>
      <div className="film-grid">
        {films.favourites.map((movie) => (
          <div
            key={movie}
            className="film-card"
            style={{
              backgroundImage: `url(/images/movies/${slug(movie)}.jpg)`,
            }}
          >
            <div className="film-overlay">{movie}</div>
          </div>
        ))}
      </div>

      {/* ACCORDIONS */}
      <h3 className="sub-title mt-3">Other Language Watch</h3>

      <Accordion
        title="Malayalam"
        isOpen={open === "malayalam"}
        onToggle={() => toggle("malayalam")}
        items={films.seen.malayalam}
      />

      <Accordion
        title="Hindi"
        isOpen={open === "hindi"}
        onToggle={() => toggle("hindi")}
        items={films.seen.hindi}
      />
    </section>
  );
}

/* ---------- Accordion ---------- */

function Accordion({ title, isOpen, onToggle, items }) {
  return (
    <div className="film-accordion">
      <button className="film-accordion-header" onClick={onToggle}>
        <span>{title}</span>
        <span className={`arrow ${isOpen ? "open" : ""}`}>▾</span>
      </button>

      {isOpen && (
        <div className="film-accordion-body">
          <div className="film-pill-cloud">
            {items.map((movie) => (
              <span key={movie} className="film-pill">
                {movie}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Utils ---------- */

function slug(str) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}
