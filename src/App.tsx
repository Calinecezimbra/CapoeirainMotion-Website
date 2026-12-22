import { useEffect, useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { HeroHouse } from "./components/HeroHouse";
import { Wordmark } from "./components/Logo";
import { COPY, LANGS } from "./lib/i18n";
import { LISTINGS, WHATSAPP_DISPLAY, WHATSAPP_URL } from "./lib/listings";
import {
  addDays,
  compatibility,
  formatDate,
  gbp,
  holdingDeposit,
  residentialBalance,
  securityDeposit,
  stayBalance,
  stayDeposit,
  stayTotal,
} from "./lib/money";
import type {
  Area,
  Category,
  Cleanliness,
  Lang,
  Listing,
  MatchPrefs,
  Mode,
  Nights,
  RightToRent,
  Schedule,
  Vibe,
} from "./lib/types";

const FLOOR_TO_CAT: Category[] = ["shared", "ensuite", "studio", "flat"];
const NIGHT_OPTIONS: Nights[] = [7, 14, 30, 60];
const IMMEDIATE_CUTOFF = "2027-01-01";

function readLang(): Lang {
  const stored = localStorage.getItem("r2r-lang");
  if (stored === "en" || stored === "pt" || stored === "es" || stored === "it" || stored === "ro") return stored;
  return "en";
}

function readSaved(): string[] {
  try {
    const parsed = JSON.parse(localStorage.getItem("r2r-saved") || "[]") as unknown;
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [lang, setLang] = useState<Lang>(readLang);
  const [mode, setMode] = useState<Mode>("residential");
  const [category, setCategory] = useState<Category>("all");
  const [area, setArea] = useState<Area>("all");
  const [floor, setFloor] = useState<number | null>(null);
  const [saved, setSaved] = useState<string[]>(readSaved);
  const [savedOpen, setSavedOpen] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [rtr, setRtr] = useState<RightToRent>("citizen");
  const [nights, setNights] = useState<Nights>(14);
  const [checkIn, setCheckIn] = useState("2027-02-06");
  const [notice, setNotice] = useState<string | null>(null);
  const [prefs, setPrefs] = useState<MatchPrefs>({ schedule: "nine", vibe: "balanced", cleanliness: "standard" });

  const t = COPY[lang];
  const detail = LISTINGS.find((item) => item.id === detailId) ?? null;

  useEffect(() => {
    localStorage.setItem("r2r-lang", lang);
    document.documentElement.lang = lang === "en" ? "en-GB" : lang;
  }, [lang]);

  useEffect(() => {
    localStorage.setItem("r2r-saved", JSON.stringify(saved));
  }, [saved]);

  const scoped = useMemo(
    () => LISTINGS.filter((item) => area === "all" || item.area === area),
    [area],
  );

  const visible = useMemo(
    () => scoped.filter((item) => category === "all" || item.category === category),
    [scoped, category],
  );

  const counts = useMemo(() => {
    const count = (cat: Category) => scoped.filter((item) => cat === "all" || item.category === cat).length;
    return {
      all: count("all"),
      shared: count("shared"),
      flat: count("flat"),
      studio: count("studio"),
      ensuite: count("ensuite"),
    };
  }, [scoped]);

  const savedListings = LISTINGS.filter((item) => saved.includes(item.id));
  const hmoMatches = useMemo(() => {
    return LISTINGS.filter((item) => item.category === "shared" || item.category === "ensuite")
      .map((item) => ({ item, score: compatibility(item, prefs) }))
      .sort((a, b) => b.score - a.score);
  }, [prefs]);

  const studio = LISTINGS.find((item) => item.id === "studio-islington")!;
  const flat = LISTINGS.find((item) => item.id === "flat-greenwich")!;
  const halfFlat = flat.monthly / 2;
  const monthSave = studio.monthly - halfFlat;

  const toggleSaved = (id: string) => {
    setSaved((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  };

  const selectFloor = (next: number) => {
    setFloor(next);
    setCategory(FLOOR_TO_CAT[next]);
    document.getElementById("homes")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const openDetail = (id: string) => {
    setDetailId(id);
    setSavedOpen(false);
    setPhotoIndex(0);
    setNotice(null);
  };

  const changeMode = (next: Mode) => {
    setMode(next);
    setNotice(null);
  };

  const money = (value: number) => gbp(value, lang);

  return (
    <div className="app">
      <div className="ribbon">{t.ribbon}</div>
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Rooms 2 Rent London">
          <Wordmark />
        </a>
        <div className="topbar-actions">
          <div className="lang-switch" role="group" aria-label={t.langLabel}>
            {LANGS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={lang === item.id ? "lang-btn is-on" : "lang-btn"}
                onClick={() => setLang(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <button type="button" className="saved-btn" onClick={() => setSavedOpen(true)}>
            <HeartIcon filled={saved.length > 0} />
            <span>{saved.length}</span>
            <span className="saved-word">{t.saved}</span>
          </button>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">{t.heroEyebrow}</p>
            <h1>{t.heroTitle}</h1>
            <p className="hero-sub">{t.heroSub}</p>
            <a className="btn btn-cyan" href="#homes">
              {t.heroCta}
            </a>
            <p className="hero-hint">{t.heroHint}</p>
          </div>
          <HeroHouse
            activeFloor={floor}
            labels={[t.floorShared, t.floorEnsuite, t.floorStudio, t.floorFlat]}
            onFloor={selectFloor}
          />
        </section>

        <section className="mode-wrap" aria-label={t.howTitle}>
          <div className="mode-switch">
            <button
              type="button"
              className={mode === "residential" ? "mode-btn is-on" : "mode-btn"}
              onClick={() => changeMode("residential")}
            >
              <strong>{t.modeResidential}</strong>
              <span>{t.modeResidentialSub}</span>
            </button>
            <button
              type="button"
              className={mode === "short" ? "mode-btn is-on" : "mode-btn"}
              onClick={() => changeMode("short")}
            >
              <strong>{t.modeShort}</strong>
              <span>{t.modeShortSub}</span>
            </button>
          </div>
        </section>

        <section className="section" id="homes">
          <div className="section-head">
            <h2>{t.listingsTitle}</h2>
            <p>{mode === "residential" ? t.listingsSubRes : t.listingsSubShort}</p>
          </div>

          <div className="filters">
            <div className="tabs" role="tablist">
              {(
                [
                  ["all", t.catAll, counts.all],
                  ["shared", t.catShared, counts.shared],
                  ["flat", t.catFlat, counts.flat],
                  ["studio", t.catStudio, counts.studio],
                  ["ensuite", t.catEnsuite, counts.ensuite],
                ] as const
              ).map(([id, label, count]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={category === id}
                  className={category === id ? "tab is-on" : "tab"}
                  onClick={() => {
                    setCategory(id);
                    setFloor(id === "all" ? null : FLOOR_TO_CAT.indexOf(id));
                  }}
                >
                  {label} <span>{count}</span>
                </button>
              ))}
            </div>
            <label className="area-filter">
              <span>{t.areaLabel}</span>
              <select value={area} onChange={(event) => setArea(event.target.value as Area)}>
                <option value="all">{t.areaAll}</option>
                <option value="south">{t.areaSouth}</option>
                <option value="north">{t.areaNorth}</option>
                <option value="eastwest">{t.areaEastWest}</option>
              </select>
            </label>
          </div>

          {visible.length === 0 ? (
            <div className="empty">
              <p>{t.empty}</p>
              <button
                type="button"
                className="btn btn-navy"
                onClick={() => {
                  setCategory("all");
                  setArea("all");
                  setFloor(null);
                }}
              >
                {t.reset}
              </button>
            </div>
          ) : (
            <motion.div className="grid" layout>
              {visible.map((item, index) => {
                const score =
                  mode === "residential" && (item.category === "shared" || item.category === "ensuite")
                    ? compatibility(item, prefs)
                    : null;
                return (
                  <motion.article
                    key={item.id}
                    className="card"
                    layout
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.04, type: "spring", stiffness: 260, damping: 24 }}
                    whileHover={{ y: -6, rotateX: 2, rotateY: -2 }}
                    style={{ transformPerspective: 900 }}
                  >
                    <button type="button" className="card-photo" onClick={() => openDetail(item.id)}>
                      <img src={item.photos[0]} alt={item.titles[lang]} />
                    </button>
                    <button
                      type="button"
                      className={saved.includes(item.id) ? "heart is-on" : "heart"}
                      aria-label={saved.includes(item.id) ? t.unsaveHome : t.saveHome}
                      onClick={() => toggleSaved(item.id)}
                    >
                      <HeartIcon filled={saved.includes(item.id)} />
                    </button>
                    <div className="card-body">
                      <p className="card-kicker">
                        {item.neighbourhood} · {item.postcode}
                      </p>
                      <h3>{item.titles[lang]}</h3>
                      <p className="card-address">
                        {item.address}, {item.postcode}
                      </p>
                      <p className="card-meta">
                        {item.tube} · {item.walkMin} {t.walk}
                      </p>
                      <div className="card-tags">
                        <span>{item.billsIncluded ? t.billsIn : t.billsOut}</span>
                        <span>
                          {mode === "short"
                            ? t.licensed
                            : `${t.availableFrom} ${formatDate(item.availableFrom, lang)}`}
                        </span>
                        {score !== null && (
                          <span className="tag-match">
                            {score}% {t.matchBadge}
                          </span>
                        )}
                      </div>
                      <div className="card-foot">
                        <p className="price">
                          {money(mode === "residential" ? item.monthly : item.nightly)}
                          <small>{mode === "residential" ? t.perMonth : t.perNight}</small>
                        </p>
                        <button type="button" className="text-link" onClick={() => openDetail(item.id)}>
                          {t.viewHome}
                        </button>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </motion.div>
          )}
        </section>

        {mode === "residential" ? (
          <section className="section section-soft" id="match">
            <div className="section-head">
              <h2>{t.matchTitle}</h2>
              <p>{t.matchSub}</p>
            </div>
            <div className="match-layout">
              <div className="panel">
                <PrefGroup
                  label={t.schedule}
                  value={prefs.schedule}
                  options={[
                    ["nine", t.nine],
                    ["shift", t.shift],
                    ["student", t.student],
                  ]}
                  onChange={(value) => setPrefs((current) => ({ ...current, schedule: value as Schedule }))}
                />
                <PrefGroup
                  label={t.vibe}
                  value={prefs.vibe}
                  options={[
                    ["quiet", t.quiet],
                    ["balanced", t.balanced],
                    ["social", t.social],
                  ]}
                  onChange={(value) => setPrefs((current) => ({ ...current, vibe: value as Vibe }))}
                />
                <PrefGroup
                  label={t.clean}
                  value={prefs.cleanliness}
                  options={[
                    ["strict", t.strict],
                    ["standard", t.standard],
                  ]}
                  onChange={(value) => setPrefs((current) => ({ ...current, cleanliness: value as Cleanliness }))}
                />
              </div>
              <div className="match-list">
                {hmoMatches.map(({ item, score }) => (
                  <button key={item.id} type="button" className="match-row" onClick={() => openDetail(item.id)}>
                    <img src={item.photos[0]} alt="" />
                    <span>
                      <strong>{item.titles[lang]}</strong>
                      <small>
                        {item.neighbourhood} · {money(item.monthly)}
                        {t.perMonth}
                      </small>
                    </span>
                    <b>{score}%</b>
                  </button>
                ))}
              </div>
            </div>

            <div className="buddy panel">
              <div>
                <h3>{t.buddyTitle}</h3>
                <p>{t.buddySub}</p>
              </div>
              <div className="buddy-grid">
                <div>
                  <span>{t.soloStudio}</span>
                  <strong>{money(studio.monthly)}</strong>
                </div>
                <div>
                  <span>{t.sharedFlat}</span>
                  <strong>{money(halfFlat)}</strong>
                </div>
                <div>
                  <span>{t.saveMonth}</span>
                  <strong>{money(monthSave)}</strong>
                </div>
                <div>
                  <span>{t.saveYear}</span>
                  <strong>{money(monthSave * 12)}</strong>
                </div>
              </div>
              <p className="fine">{t.buddyNote}</p>
            </div>
          </section>
        ) : (
          <section className="section section-soft" id="stay">
            <div className="section-head">
              <h2>{t.stayTitle}</h2>
              <p>{t.staySub}</p>
            </div>
            <div className="stay-panel panel">
              <div className="night-row">
                {NIGHT_OPTIONS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    className={nights === option ? "night is-on" : "night"}
                    onClick={() => setNights(option)}
                  >
                    {option} {t.nights}
                  </button>
                ))}
              </div>
              <label className="date-field">
                <span>{t.checkIn}</span>
                <input type="date" value={checkIn} onChange={(event) => setCheckIn(event.target.value)} />
              </label>
              <p className="date-out">
                {t.checkOut}: <strong>{formatDate(addDays(checkIn, nights), lang)}</strong>
              </p>
              <div className="note">
                <strong>{t.shortNoteTitle}</strong>
                <p>{t.shortNote}</p>
              </div>
            </div>
          </section>
        )}

        <section className="section how">
          <h2>{t.howTitle}</h2>
          <div className="how-grid">
            <article>
              <h3>{t.modeResidential}</h3>
              <p>{t.howRes}</p>
            </article>
            <article>
              <h3>{t.modeShort}</h3>
              <p>{t.howShort}</p>
            </article>
          </div>
        </section>
      </main>

      <footer className="footer">
        <Wordmark compact />
        <p>{t.footer}</p>
        <p className="fine">
          {t.studioCredit} · {WHATSAPP_DISPLAY}
        </p>
      </footer>

      <nav className="mobile-bar" aria-label="Mobile">
        <a href="#homes">{t.navExplore}</a>
        <button
          type="button"
          onClick={() => {
            changeMode("residential");
            requestAnimationFrame(() => document.getElementById("match")?.scrollIntoView({ behavior: "smooth" }));
          }}
        >
          {t.navMatch}
        </button>
        <button type="button" onClick={() => setSavedOpen(true)}>
          {t.navSaved} ({saved.length})
        </button>
        <a href={WHATSAPP_URL} target="_blank" rel="noreferrer">
          {t.navWhatsapp}
        </a>
      </nav>

      <AnimatePresence>
        {savedOpen && (
          <Drawer title={t.savedTitle} closeLabel={t.detailClose} onClose={() => setSavedOpen(false)}>
            {savedListings.length === 0 ? (
              <p className="fine">{t.savedEmpty}</p>
            ) : (
              <div className="saved-list">
                {savedListings.map((item) => (
                  <button key={item.id} type="button" className="match-row" onClick={() => openDetail(item.id)}>
                    <img src={item.photos[0]} alt="" />
                    <span>
                      <strong>{item.titles[lang]}</strong>
                      <small>
                        {item.neighbourhood} · {money(mode === "residential" ? item.monthly : item.nightly)}
                      </small>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </Drawer>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {detail && (
          <Drawer title={detail.titles[lang]} closeLabel={t.detailClose} onClose={() => setDetailId(null)} wide>
            <DetailBody
              listing={detail}
              lang={lang}
              mode={mode}
              photoIndex={photoIndex}
              setPhotoIndex={setPhotoIndex}
              rtr={rtr}
              setRtr={setRtr}
              nights={nights}
              setNights={setNights}
              checkIn={checkIn}
              setCheckIn={setCheckIn}
              notice={notice}
              setNotice={setNotice}
              saved={saved.includes(detail.id)}
              onSave={() => toggleSaved(detail.id)}
              prefs={prefs}
            />
          </Drawer>
        )}
      </AnimatePresence>
    </div>
  );
}

function DetailBody({
  listing,
  lang,
  mode,
  photoIndex,
  setPhotoIndex,
  rtr,
  setRtr,
  nights,
  setNights,
  checkIn,
  setCheckIn,
  notice,
  setNotice,
  saved,
  onSave,
  prefs,
}: {
  listing: Listing;
  lang: Lang;
  mode: Mode;
  photoIndex: number;
  setPhotoIndex: (index: number) => void;
  rtr: RightToRent;
  setRtr: (value: RightToRent) => void;
  nights: Nights;
  setNights: (value: Nights) => void;
  checkIn: string;
  setCheckIn: (value: string) => void;
  notice: string | null;
  setNotice: (value: string | null) => void;
  saved: boolean;
  onSave: () => void;
  prefs: MatchPrefs;
}) {
  const t = COPY[lang];
  const money = (value: number) => gbp(value, lang);
  const holding = holdingDeposit(listing.monthly);
  const security = securityDeposit(listing.monthly);
  const balance = residentialBalance(listing.monthly);
  const total = stayTotal(listing.nightly, nights);
  const immediate = listing.availableFrom <= IMMEDIATE_CUTOFF;
  const score =
    listing.category === "shared" || listing.category === "ensuite" ? compatibility(listing, prefs) : null;

  const rtrCopy = {
    citizen: { title: t.rtrCitizen, next: t.rtrCitizenNext, tenant: t.rtrCitizenTenant, landlord: t.rtrCitizenLandlord },
    evisa: { title: t.rtrEvisa, next: t.rtrEvisaNext, tenant: t.rtrEvisaTenant, landlord: t.rtrEvisaLandlord },
    pending: { title: t.rtrPending, next: t.rtrPendingNext, tenant: t.rtrPendingTenant, landlord: t.rtrPendingLandlord },
  }[rtr];

  return (
    <div className="detail">
      <div className="gallery">
        <img src={listing.photos[photoIndex]} alt={listing.titles[lang]} />
        <div className="thumbs">
          {listing.photos.map((photo, index) => (
            <button
              key={photo}
              type="button"
              className={index === photoIndex ? "thumb is-on" : "thumb"}
              onClick={() => setPhotoIndex(index)}
            >
              <img src={photo} alt="" />
            </button>
          ))}
        </div>
      </div>
      <p className="card-kicker">
        {listing.neighbourhood} · {listing.address}, {listing.postcode}
      </p>
      <p>{listing.descriptions[lang]}</p>
      <p className="card-meta">
        {listing.tube} · {listing.walkMin} {t.walk} · {listing.billsIncluded ? t.billsIn : t.billsOut}
      </p>
      {score !== null && mode === "residential" && (
        <p className="match-line">
          {score}% {t.matchBadge}
        </p>
      )}
      <h3>{t.amenities}</h3>
      <div className="chips">
        {listing.billsIncluded && <span>{t.amenBills}</span>}
        <span>{t.amenWifi}</span>
        <span>{t.amenFurnished}</span>
        <span>{immediate ? t.amenMove : t.amenLater}</span>
      </div>

      {mode === "residential" ? (
        <>
          <section className="calc">
            <h3>{t.calcResTitle}</h3>
            <p className="fine">{t.calcResSub}</p>
            <CalcRow label={t.monthlyRent} value={money(listing.monthly)} />
            <CalcRow label={t.holding} value={money(holding)} note={t.holdingNote} />
            <CalcRow label={t.security} value={money(security)} note={t.securityNote} />
            <CalcRow label={t.firstMonth} value={money(listing.monthly)} />
            <CalcRow label={t.dueSigning} value={money(balance)} note={t.dueNote} strong />
          </section>
          <section className="calc">
            <h3>{t.rtrTitle}</h3>
            <p className="fine">{t.rtrSub}</p>
            <div className="rtr-grid">
              {(
                [
                  ["citizen", t.rtrCitizen],
                  ["evisa", t.rtrEvisa],
                  ["pending", t.rtrPending],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={rtr === id ? "rtr is-on" : "rtr"}
                  onClick={() => setRtr(id)}
                >
                  {label}
                </button>
              ))}
            </div>
            <p>{rtrCopy.next}</p>
            <div className="steps">
              <p>
                <strong>{t.tenantStep}.</strong> {rtrCopy.tenant}
              </p>
              <p>
                <strong>{t.landlordStep}.</strong> {rtrCopy.landlord}
              </p>
            </div>
          </section>
        </>
      ) : (
        <section className="calc">
          <h3>{t.shortCalc}</h3>
          <div className="night-row">
            {NIGHT_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                className={nights === option ? "night is-on" : "night"}
                onClick={() => setNights(option)}
              >
                {option} {t.nights}
              </button>
            ))}
          </div>
          <label className="date-field">
            <span>{t.checkIn}</span>
            <input type="date" value={checkIn} onChange={(event) => setCheckIn(event.target.value)} />
          </label>
          <p className="date-out">
            {t.checkOut}: <strong>{formatDate(addDays(checkIn, nights), lang)}</strong>
          </p>
          <CalcRow label={t.nightly} value={money(listing.nightly)} />
          <CalcRow label={`${nights} ${t.nights}`} value={money(total)} />
          <CalcRow label={t.payNow} value={money(stayDeposit(listing.nightly, nights))} strong />
          <CalcRow label={t.payCheckin} value={money(stayBalance(listing.nightly, nights))} />
          <div className="note">
            <strong>{t.shortNoteTitle}</strong>
            <p>{t.shortNote}</p>
          </div>
        </section>
      )}

      <div className="detail-actions">
        <button type="button" className="btn btn-navy" onClick={() => setNotice(t.viewingDone)}>
          {t.bookViewing}
        </button>
        <button
          type="button"
          className="btn btn-cyan"
          onClick={() => setNotice(mode === "residential" ? t.reserveDoneRes : t.reserveDoneShort)}
        >
          {t.reserveNow}
        </button>
        <a className="btn btn-ghost" href={WHATSAPP_URL} target="_blank" rel="noreferrer">
          {t.whatsapp}
        </a>
        <button type="button" className="btn btn-ghost" onClick={onSave}>
          {saved ? t.unsaveHome : t.saveHome}
        </button>
      </div>
      {notice && <p className="notice">{notice}</p>}
    </div>
  );
}

function Drawer({
  title,
  closeLabel,
  onClose,
  wide,
  children,
}: {
  title: string;
  closeLabel: string;
  onClose: () => void;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <motion.div className="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <button type="button" className="overlay-hit" aria-label={closeLabel} onClick={onClose} />
      <motion.aside
        className={wide ? "drawer drawer-wide" : "drawer"}
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", stiffness: 280, damping: 32 }}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="drawer-head">
          <h2>{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label={closeLabel}>
            ×
          </button>
        </div>
        <div className="drawer-body">{children}</div>
      </motion.aside>
    </motion.div>
  );
}

function PrefGroup({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: [string, string][];
  onChange: (value: string) => void;
}) {
  return (
    <fieldset className="pref">
      <legend>{label}</legend>
      <div className="pref-row">
        {options.map(([id, text]) => (
          <button key={id} type="button" className={value === id ? "chip is-on" : "chip"} onClick={() => onChange(id)}>
            {text}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function CalcRow({
  label,
  value,
  note,
  strong,
}: {
  label: string;
  value: string;
  note?: string;
  strong?: boolean;
}) {
  return (
    <div className={strong ? "calc-row is-strong" : "calc-row"}>
      <div>
        <span>{label}</span>
        {note && <small>{note}</small>}
      </div>
      <b>{value}</b>
    </div>
  );
}

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path
        d="M12 20s-7-4.4-7-9.2C5 8 6.8 6.4 9 6.4c1.3 0 2.4.6 3 1.6.6-1 1.7-1.6 3-1.6 2.2 0 4 1.6 4 4.4C19 15.6 12 20 12 20Z"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.7"
      />
    </svg>
  );
}
