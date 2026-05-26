import { useState, useEffect, useRef } from "react";
import { placesToVisit, placesVisited } from "../data/siteData";
import {
  saveTripDataToStorage,
  getTripDataFromStorage,
  exportTripDataAsJSON,
  importTripDataFromJSON,
} from "../utils/tripDataManager";
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Keyboard } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';

export default function Places() {
  const [tab, setTab] = useState("to-visit");
  const [tripData, setTripData] = useState(placesVisited);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [editFrom, setEditFrom] = useState("");
  const [editTo, setEditTo] = useState("");
  const [editDays, setEditDays] = useState("");
  const [showDataOptions, setShowDataOptions] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  // Load data from localStorage on mount
  useEffect(() => {
    const savedData = getTripDataFromStorage(placesVisited);

    // Merge stored data with defaults so newly added fields (images, dates) are available
    const merged = placesVisited.map((defaultTrip) => {
      let stored = null;
      if (Array.isArray(savedData)) {
        stored = savedData.find((t) => t && String(t.id) === String(defaultTrip.id)) || null;
      } else if (savedData && typeof savedData === 'object') {
        // savedData might be a map/object — try to find by id in values
        const values = Object.values(savedData);
        stored = values.find((t) => t && String(t.id) === String(defaultTrip.id)) || null;
      }

      if (!stored) return defaultTrip;

      const imagesFromStored = Array.isArray(stored.images) && stored.images.length > 0 ? stored.images : (Array.isArray(defaultTrip.images) ? defaultTrip.images : []);

      const mergedTrip = {
        // always start from defaultTrip so placeholders exist
        ...defaultTrip,
        // then overlay stored values for known keys
        tripDetails: (stored && stored.tripDetails) ? stored.tripDetails : defaultTrip.tripDetails,
        images: imagesFromStored,
        dateFrom: (stored && typeof stored.dateFrom !== 'undefined' && stored.dateFrom !== null && stored.dateFrom !== '') ? stored.dateFrom : (defaultTrip.dateFrom || ''),
        dateTo: (stored && typeof stored.dateTo !== 'undefined' && stored.dateTo !== null && stored.dateTo !== '') ? stored.dateTo : (defaultTrip.dateTo || ''),
        days: (stored && (stored.days !== undefined && stored.days !== null)) ? stored.days : (defaultTrip.days !== undefined && defaultTrip.days !== null ? defaultTrip.days : null),
      };

      // copy through any other stored keys (without overwriting the main ones)
      Object.keys(stored).forEach((k) => {
        if (!['tripDetails','images','dateFrom','dateTo','days','id','name','description'].includes(k)) {
          mergedTrip[k] = stored[k];
        }
      });

      // debug: log when stored images exist but are empty to trace issue
      if (stored && Array.isArray(stored.images) && stored.images.length === 0) {
        console.warn(`Places: stored images empty for id=${stored.id}, falling back to default images (count=${(defaultTrip.images||[]).length})`);
      }

      return mergedTrip;
    });

    console.log('Places: loaded savedData (type):', typeof savedData, Array.isArray(savedData) ? 'array' : 'object');
    console.log('Places: merged tripData sample (id=4):', merged.find(t => String(t.id) === '4'));

    setTripData(merged);
    // reset image index when data loads
    setCurrentImageIndex(0);
  }, []);

  // Reset current image index whenever selectedTrip changes
  useEffect(() => {
    setCurrentImageIndex(0);
  }, [selectedTrip && selectedTrip.id]);

  const handleEdit = (trip) => {
    setEditingId(trip.id);
    setEditText(trip.tripDetails);
    setEditFrom(trip.dateFrom || "");
    setEditTo(trip.dateTo || "");
    setEditDays(trip.days || "");
  };

  const handleSave = (id) => {
    const updatedTrips = tripData.map((trip) =>
      trip.id === id
        ? { ...trip, tripDetails: editText, dateFrom: editFrom, dateTo: editTo, days: editDays === "" ? null : Number(editDays) }
        : trip
    );
    setTripData(updatedTrips);
    saveTripDataToStorage(updatedTrips);
    setEditingId(null);
    setEditText("");
    setEditFrom("");
    setEditTo("");
    setEditDays("");

    const updatedTrip = updatedTrips.find((t) => t.id === id);
    if (updatedTrip) setSelectedTrip(updatedTrip);
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditText("");
  };

  const handleImageUpload = async (e, tripId) => {
    // Upload functionality temporarily removed per request.
    // This handler is intentionally left inert so the input (if present) does nothing.
  };

  const handleRemoveImage = (tripId, imageIndex) => {
    setTripData((prevTripData) => {
      const updatedTrips = prevTripData.map((trip) => {
        if (trip.id === tripId) {
          return {
            ...trip,
            images: trip.images.filter((_, idx) => idx !== imageIndex),
          };
        }
        return trip;
      });

      saveTripDataToStorage(updatedTrips);

      if (selectedTrip && selectedTrip.id === tripId) {
        const updatedTrip = updatedTrips.find((t) => t.id === tripId);
        setSelectedTrip(updatedTrip);
      }

      return updatedTrips;
    });
  };

  // Remove a broken image when it fails to load, and persist the change
  const removeBrokenImage = (tripId, imageIndex) => {
    setTripData((prevTripData) => {
      const updatedTrips = prevTripData.map((trip) => {
        if (trip.id === tripId) {
          const newImages = (trip.images || []).filter((_, idx) => idx !== imageIndex);
          return { ...trip, images: newImages };
        }
        return trip;
      });

      saveTripDataToStorage(updatedTrips);

      // Update selectedTrip and slider index if needed
      if (selectedTrip && selectedTrip.id === tripId) {
        const updatedTrip = updatedTrips.find((t) => t.id === tripId);
        setSelectedTrip(updatedTrip);
        const newLen = updatedTrip?.images?.length || 0;
        setCurrentImageIndex((cur) => Math.max(0, Math.min(cur, Math.max(0, newLen - 1))));
        if (swiperRef.current) {
          const target = Math.min(currentImageIndex, Math.max(0, newLen - 1));
          try { swiperRef.current.slideTo(target); } catch (e) { /* ignore */ }
        }
      }

      return updatedTrips;
    });
  };

  const swiperRef = useRef(null);
  const [swiperInstance, setSwiperInstance] = useState(null);

  const handleExportData = () => {
    exportTripDataAsJSON(tripData);
  };

  const handleImportData = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const importedData = await importTripDataFromJSON(file);
      setTripData(importedData);
      saveTripDataToStorage(importedData);
      alert("Data imported successfully!");
      e.target.value = "";
      setShowDataOptions(false);
    } catch (error) {
      alert("Error importing data: " + error.message);
    }
  };

  // Split n images into balanced rows of 3/2/1 as needed (e.g. 8 -> [3,3,2], 5 -> [3,2])
  const splitIntoRows = (n) => {
    const rows = [];
    let remaining = n;
    while (remaining > 0) {
      if (remaining % 3 === 1 && remaining >= 4) {
        rows.push(2);
        remaining -= 2;
      } else if (remaining >= 3) {
        rows.push(3);
        remaining -= 3;
      } else {
        rows.push(remaining);
        remaining = 0;
      }
    }
    return rows;
  };

  return (
    <section id="places" className="section section-places">
      <div className="container">
        <div className="places-header">
          <div>
            <h2 className="section-title">Places</h2>
            <p className="section-lead">Wishlist and where I've been.</p>
          </div>
          <div className="data-options">
            <button
              type="button"
              className="data-options-toggle"
              onClick={() => setShowDataOptions(!showDataOptions)}
              title="Data management options"
            >
              ⚙️
            </button>
            {showDataOptions && (
              <div className="data-options-menu">
                <button
                  type="button"
                  onClick={handleExportData}
                  className="option-button"
                >
                  📥 Export Data
                </button>
                <label className="option-button import-label">
                  📤 Import Data
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImportData}
                    style={{ display: "none" }}
                  />
                </label>
              </div>
            )}
          </div>
        </div>

        <div className="places-tabs">
          <button
            type="button"
            className={tab === "to-visit" ? "active" : ""}
            onClick={() => {
              setTab("to-visit");
              setSelectedTrip(null);
            }}
          >
            To visit
          </button>
          <button
            type="button"
            className={tab === "visited" ? "active" : ""}
            onClick={() => {
              setTab("visited");
              setSelectedTrip(null);
            }}
          >
            Visited
          </button>
        </div>

        {tab === "visited" && !selectedTrip && (
          <div className="places-visited">
            <ul className="places-list">
              {tripData.map((place) => (
                <li key={place.id}>
                  <button
                    type="button"
                    className="trip-link"
                    onClick={() => setSelectedTrip(place)}
                  >
                    <div className="trip-link-content">
                      <span>{place.name}</span>
                      {/* Show Mussorie images inline like a small grid when listing */}
                      {place.id === 4 && place.images && place.images.length > 0 && (
                        <div className="mussorie-thumb-grid" style={{ display: 'flex', gap: '6px', marginLeft: '12px' }}>
                          {place.images.map((img, i) => (
                            <img key={i} src={img} alt={`mussorie-thumb-${i}`} style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 4 }} />
                          ))}
                        </div>
                      )}
                      {place.images && place.images.length > 0 && (
                        <span className="image-count">
                          🖼️ {place.images.length}
                        </span>
                      )}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {tab === "visited" && selectedTrip && (
          <div className="trip-detail-view">
            {/* <button
              type="button"
              className="back-button"
              onClick={() => setSelectedTrip(null)}
            >
              ← Back to Places
            </button> */}

            <div className="trip-header">
              <div className="trip-header-left">
                <h3>{selectedTrip.name}</h3>
                <p className="trip-description">{selectedTrip.description}</p>
              </div>

              <div className="trip-header-right">
                {! (editingId === selectedTrip.id) && (
                  <button
                    type="button"
                    className="edit-button header-edit"
                    onClick={() => handleEdit(selectedTrip)}
                  >
                    ✎ Edit Trip
                  </button>
                )}
              </div>
            </div>

            {editingId === selectedTrip.id ? (
              <div className="trip-edit-mode">
                <div className="trip-dates-edit">
                  <label className="date-label">
                    <span className="label-top">From</span>
                    <input type="date" value={editFrom} onChange={(e) => setEditFrom(e.target.value)} />
                  </label>
                  <label className="date-label">
                    <span className="label-top">To</span>
                    <input type="date" value={editTo} onChange={(e) => setEditTo(e.target.value)} />
                  </label>
                  <label className="date-label">
                    <span className="label-top">Days</span>
                    <input type="number" min="1" value={editDays} onChange={(e) => setEditDays(e.target.value)} placeholder="--" />
                  </label>
                </div>

                <label htmlFor="trip-textarea" className="edit-label">
                  Edit Trip Details:
                </label>
                <textarea
                  id="trip-textarea"
                  className="trip-textarea"
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  placeholder="Document your trip day by day..."
                />

                <div className="edit-actions">
                  <button
                    type="button"
                    className="save-button"
                    onClick={() => handleSave(selectedTrip.id)}
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    className="cancel-button"
                    onClick={handleCancel}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="trip-view-mode">
                <div className="trip-meta">
                  {(selectedTrip.dateFrom || selectedTrip.dateTo) && (
                    <p className="trip-dates">
                       {selectedTrip.dateFrom || '—'} {selectedTrip.dateFrom && selectedTrip.dateTo ? '→' : ''} {selectedTrip.dateTo || ''}
                    </p>
                  )}
                  {selectedTrip.days ? (
                    <p className="trip-days">{selectedTrip.days} days</p>
                  ) : null}
                </div>

                <div className="trip-content">
                  {String(selectedTrip.tripDetails || "").split("\n").map((line, idx) => (
                    <p key={idx} className="trip-line">
                      {line}
                    </p>
                  ))}
                </div>
                {/* edit button moved to header for better alignment */}
              </div>
            )}

            {/* Image Gallery */}
            <div className="trip-images-section">
              <h4 className="images-title">Trip Photos</h4>

              {selectedTrip.images && selectedTrip.images.length > 0 ? (
                <>
                <div className="image-slider" style={{ position: 'relative' }}>
                  <Swiper
                    modules={[Navigation, Keyboard]}
                    navigation
                    keyboard
                    onSwiper={(sw) => { setSwiperInstance(sw); swiperRef.current = sw; }}
                    onSlideChange={(s) => setCurrentImageIndex(s.activeIndex)}
                    style={{ width: '100%', height: '80vh', marginBottom: 12 }}
                  >
                    {selectedTrip.images.map((img, idx) => (
                      <SwiperSlide key={idx}>
                        <img
                          src={img}
                          alt={`Trip ${selectedTrip.id} - Photo ${idx + 1}`}
                          style={{ width: '100%', height: '80vh', objectFit: 'cover', objectPosition: 'center', borderRadius: 8, cursor: 'zoom-in' }}
                          onError={(e) => {
                            console.error('Swiper image failed to load:', e.target.src);
                            // remove the broken image from data/store
                            removeBrokenImage(selectedTrip.id, idx);
                          }}
                          onClick={() => { setLightboxIndex(idx); setLightboxOpen(true); }}
                        />
                      </SwiperSlide>
                    ))}
                  </Swiper>

                  <div className="slider-thumbs" style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                    {selectedTrip.images.map((img, idx) => (
                      <button
                        key={idx}
                        onClick={() => { swiperRef.current && swiperRef.current.slideTo(idx); setLightboxIndex(idx); }}
                        style={{
                          border: idx === currentImageIndex ? '2px solid #333' : '1px solid #ddd',
                          padding: 0,
                          borderRadius: 6,
                          overflow: 'hidden',
                          width: 72,
                          height: 48,
                          background: 'none'
                        }}
                        aria-label={`Show image ${idx + 1}`}
                      >
                        <img src={img} alt={`thumb-${idx}`} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center', display: 'block' }} />
                      </button>
                    ))}
                  </div>
                  </div>
                {lightboxOpen && (
                  <div
                    className="lightbox-overlay"
                    style={{
                      position: 'fixed',
                      inset: 0,
                      background: 'rgba(0,0,0,0.85)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      zIndex: 9999,
                    }}
                    onClick={() => setLightboxOpen(false)}
                  >
                    <button
                      type="button"
                      aria-label="Close"
                      style={{ position: 'absolute', top: 20, right: 20, background: 'transparent', color: '#fff', fontSize: 28, border: 'none' }}
                      onClick={(e) => { e.stopPropagation(); setLightboxOpen(false); }}
                    >
                      ✕
                    </button>

                    <button
                      type="button"
                      aria-label="Previous"
                      onClick={(e) => { e.stopPropagation(); setLightboxIndex((i) => Math.max(0, i - 1)); swiperRef.current && swiperRef.current.slideTo(Math.max(0, lightboxIndex - 1)); }}
                      style={{ position: 'absolute', left: 20, background: 'transparent', color: '#fff', fontSize: 36, border: 'none' }}
                    >
                      ◀
                    </button>

                    <img
                      src={selectedTrip.images[lightboxIndex]}
                      alt={`Lightbox ${lightboxIndex + 1}`}
                      onClick={(e) => e.stopPropagation()}
                      style={{ maxWidth: '95%', maxHeight: '90%', objectFit: 'contain', borderRadius: 6 }}
                    />

                    <button
                      type="button"
                      aria-label="Next"
                      onClick={(e) => { e.stopPropagation(); setLightboxIndex((i) => Math.min((selectedTrip.images||[]).length - 1, i + 1)); swiperRef.current && swiperRef.current.slideTo(Math.min((selectedTrip.images||[]).length - 1, lightboxIndex + 1)); }}
                      style={{ position: 'absolute', right: 20, background: 'transparent', color: '#fff', fontSize: 36, border: 'none' }}
                    >
                      ▶
                    </button>
                  </div>
                )}
                </>
              ) : (
                <p className="no-images">No photos available.</p>
              )}
            </div>
          </div>
        )}

        {tab === "to-visit" && (
          <div className="places-to-visit">
            <div className="place-group">
              <h3>North & elsewhere</h3>
              <ul className="places-tags">
                {placesToVisit.north.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
            <div className="place-group">
              <h3>South India</h3>
              <ul className="places-tags">
                {placesToVisit.southIndia.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
            <div className="place-group kerala">
              <h3>Kerala (district-wise)</h3>
              {placesToVisit.kerala.map((row) => (
                <div key={row.district} className="kerala-row">
                  <strong>{row.district}</strong>
                  {row.spots.length > 0 && (
                    <ul>
                      {row.spots.map((spot, i) => (
                        <li key={`${row.district}-${i}`}>{spot}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
