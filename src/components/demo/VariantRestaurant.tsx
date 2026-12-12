"use client";

import { useState, type FormEvent } from "react";
import { DemoArt } from "./DemoArtwork";
import { DEMO_FORM_NOTICE, type DemoProduct } from "./types";

type MenuTab = "Starters" | "Mains" | "Desserts";

interface Dish {
  name: string;
  desc: string;
  price: string;
  tag: string;
}

const MENU: Record<MenuTab, Dish[]> = {
  Starters: [
    {
      name: "Wood-Roasted Flatbread & Smoked Butter",
      desc: "Heritage spelt dough blistered over birch embers, whipped cultured butter, flaky sea salt.",
      price: "€11",
      tag: "V · Wood-Fired",
    },
    {
      name: "Hand-Dived Scallop Crudo",
      desc: "Green gooseberry aguachile, cold-pressed rapeseed oil, crispy sea herbs.",
      price: "€18",
      tag: "GF · Raw",
    },
    {
      name: "Charred Heirloom Leeks",
      desc: "Aged hazelnut romesco, pickled mustard seeds, sheep’s milk curd.",
      price: "€14",
      tag: "V · GF",
    },
    {
      name: "Dry-Aged Beef Tartare",
      desc: "Smoked bone marrow emulsion, shallots, sourdough crisp.",
      price: "€17",
      tag: "House Signature",
    },
  ],
  Mains: [
    {
      name: "Hearth-Roasted Turbot on the Bone",
      desc: "Brown butter, sea aster, crushed pink fir potatoes, fermented lemon.",
      price: "€38",
      tag: "GF · Catch of the Day",
    },
    {
      name: "42-Day Ribeye Over Oak Coals",
      desc: "Charred Roscoff onion, black garlic jus, bitter leaf salad (for one or to share).",
      price: "€44",
      tag: "GF · Wood-Fired",
    },
    {
      name: "Maitake Mushroom & Chestnut Agnolotti",
      desc: "Roasted yeast broth, aged Comté, crispy sage.",
      price: "€26",
      tag: "V · Seasonal",
    },
    {
      name: "Slow-Braised Lamb Shoulder",
      desc: "Smoked aubergine purée, preserved quince, flatbread and herb oil.",
      price: "€34",
      tag: "Chef’s Selection",
    },
  ],
  Desserts: [
    {
      name: "Burnt Honey & Meadowsweet Custard",
      desc: "Poached orchard figs, buckwheat shortbread.",
      price: "€12",
      tag: "V",
    },
    {
      name: "70% Dark Chocolate & Olive Oil Mousse",
      desc: "Flaky Maldon salt, roasted cocoa nibs, sourdough ice cream.",
      price: "€13",
      tag: "V · Signature",
    },
    {
      name: "Wood-Fired Pear Galette",
      desc: "Crème fraîche, toasted almond praline.",
      price: "€12",
      tag: "V",
    },
    {
      name: "Artisanal Cheese Board",
      desc: "Three farmhouse cheeses, quince paste, walnut rye crackers.",
      price: "€16",
      tag: "Local Creameries",
    },
  ],
};

const HOURS = [
  { day: "Wednesday – Thursday", time: "17:30 — 22:30" },
  { day: "Friday", time: "12:30 — 15:00 · 17:30 — 23:00" },
  { day: "Saturday", time: "12:00 — 15:30 · 17:30 — 23:00" },
  { day: "Sunday", time: "12:00 — 18:00 (Sunday Hearth)" },
  { day: "Monday – Tuesday", time: "Closed (Private Events Only)" },
];

export function VariantRestaurant({ product }: { product: DemoProduct }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<MenuTab>("Starters");
  const [date, setDate] = useState("2026-10-18");
  const [time, setTime] = useState("19:30");
  const [guests, setGuests] = useState("4");
  const [seating, setSeating] = useState("Main Dining Room");
  const [resNotice, setResNotice] = useState<string | null>(null);

  function handleReserve(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setResNotice(
      `Table for ${guests} on ${date} at ${time} (${seating}) — ${DEMO_FORM_NOTICE}`,
    );
  }

  return (
    <div className="v6">
      <header className="d-nav">
        <div className="d-wrap d-nav__inner">
          <a href="#top" className="d-nav__brand">
            {product.name}
          </a>

          <ul className="d-nav__links">
            <li><a href="#menu">Menu</a></li>
            <li><a href="#reserve">Reserve</a></li>
            <li><a href="#visit">Hours & Location</a></li>
          </ul>

          <div className="d-nav__right">
            <a href="#reserve" className="d-btn d-btn--solid d-btn--sm">
              Book a table
            </a>
            <button
              type="button"
              className="d-nav__toggle"
              aria-expanded={menuOpen}
              aria-label="Toggle navigation"
              onClick={() => setMenuOpen((o) => !o)}
            >
              {menuOpen ? "×" : "≡"}
            </button>
          </div>
        </div>

        <nav className={`d-nav__mobile${menuOpen ? " is-open" : ""}`} aria-label="Mobile navigation">
          <a href="#menu" onClick={() => setMenuOpen(false)}>Seasonal Menu</a>
          <a href="#reserve" onClick={() => setMenuOpen(false)}>Reservations</a>
          <a href="#visit" onClick={() => setMenuOpen(false)}>Hours & Location</a>
        </nav>
      </header>

      <main id="top">
        {/* Atmospheric Hero */}
        <section>
          <div className="d-wrap v6-hero">
            <div>
              <span className="d-mono d-accent">WOOD-FIRED KITCHEN & NATURAL CELLAR</span>
              <h1 className="v6-hero__title">{product.tagline}</h1>
              <p className="d-mute" style={{ fontSize: 17, maxWidth: "46ch", marginBottom: 28 }}>
                {product.description}
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                <a href="#reserve" className="d-btn d-btn--solid">
                  Book a table →
                </a>
                <a href="#menu" className="d-btn">
                  View tonight’s menu
                </a>
              </div>
              <p className="d-mono d-mute" style={{ marginTop: 28 }}>
                OPEN WED–SUN · 19 MARKET LANE · WALK-INS WELCOME AT THE COUNTER
              </p>
            </div>

            <div style={{ display: "grid", gap: 14 }}>
              <DemoArt
                kind="culinary"
                accent={product.accent}
                variant={1}
                label="AUTUMN HEARTH MENU"
                aspect="1 / 1"
              />
            </div>
          </div>
        </section>

        {/* Interactive Menu with Tabs */}
        <section id="menu" className="d-section d-section--alt">
          <div className="d-wrap">
            <div className="d-head">
              <div>
                <span className="d-mono d-accent">SEASONAL MENU</span>
                <h2 className="d-head__title">From the hearth</h2>
              </div>

              <div className="d-pills" role="tablist" aria-label="Menu courses">
                {(["Starters", "Mains", "Desserts"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab}
                    className={`d-pill${activeTab === tab ? " is-active" : ""}`}
                    onClick={() => setActiveTab(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="v6-menu-grid" role="tabpanel">
              {MENU[activeTab].map((dish) => (
                <article key={dish.name} className="v6-dish">
                  <div className="v6-dish__head">
                    <h3 className="v6-dish__name">{dish.name}</h3>
                    <span className="d-mono" style={{ fontSize: 14, fontWeight: 500 }}>
                      {dish.price}
                    </span>
                  </div>
                  <p className="d-mute" style={{ fontSize: 14 }}>
                    {dish.desc}
                  </p>
                  <span className="d-mono d-accent" style={{ fontSize: 10 }}>
                    {dish.tag}
                  </span>
                </article>
              ))}
            </div>

            <p className="d-mono d-mute" style={{ marginTop: 24 }}>
              MENUS CHANGE DAILY WITH THE MARKET · PLEASE ADVISE OUR TEAM OF ANY ALLERGIES
            </p>
          </div>
        </section>

        {/* Reservation Form */}
        <section id="reserve" className="d-section">
          <div className="d-wrap v6-reserve-grid">
            <div style={{ display: "grid", gap: 16 }}>
              <span className="d-mono d-accent">RESERVATIONS</span>
              <h2 className="d-head__title" style={{ marginTop: 0 }}>
                Pull up a chair
              </h2>
              <p className="d-mute" style={{ maxWidth: "44ch" }}>
                We release tables 30 days in advance. For parties of 9 or more, our private cellar
                room seats up to 18 guests around a single oak table.
              </p>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 8 }}>
                {(product.features.length > 0
                  ? product.features.slice(0, 4)
                  : ["Seasonal menu", "Online booking", "Private dining", "Wine pairings"]
                ).map((feat) => (
                  <div
                    key={feat}
                    style={{
                      padding: 14,
                      border: "1px solid var(--d-line)",
                      background: "var(--d-panel-2)",
                      fontSize: 13,
                      fontFamily: "var(--d-font-mono)",
                    }}
                  >
                    {feat}
                  </div>
                ))}
              </div>
            </div>

            <form
              className="d-form"
              style={{
                padding: 28,
                border: "1px solid var(--d-line-strong)",
                background: "var(--d-panel-2)",
              }}
              onSubmit={handleReserve}
            >
              <div className="d-form__row">
                <div className="d-field">
                  <label htmlFor="v6-date">Date</label>
                  <input
                    id="v6-date"
                    type="date"
                    className="d-input"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                  />
                </div>
                <div className="d-field">
                  <label htmlFor="v6-time">Time</label>
                  <select
                    id="v6-time"
                    className="d-select"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                  >
                    <option value="18:00">18:00</option>
                    <option value="18:45">18:45</option>
                    <option value="19:30">19:30</option>
                    <option value="20:15">20:15</option>
                    <option value="21:00">21:00</option>
                  </select>
                </div>
              </div>

              <div className="d-form__row">
                <div className="d-field">
                  <label htmlFor="v6-guests">Guests</label>
                  <select
                    id="v6-guests"
                    className="d-select"
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                  >
                    <option value="2">2 Guests</option>
                    <option value="3">3 Guests</option>
                    <option value="4">4 Guests</option>
                    <option value="6">6 Guests</option>
                    <option value="8">8 Guests</option>
                  </select>
                </div>
                <div className="d-field">
                  <label htmlFor="v6-seat">Area</label>
                  <select
                    id="v6-seat"
                    className="d-select"
                    value={seating}
                    onChange={(e) => setSeating(e.target.value)}
                  >
                    <option>Main Dining Room</option>
                    <option>Chef’s Kitchen Counter</option>
                    <option>Heated Courtyard</option>
                  </select>
                </div>
              </div>

              <div className="d-form__row">
                <div className="d-field">
                  <label htmlFor="v6-name">Guest name</label>
                  <input id="v6-name" className="d-input" placeholder="Samira Kelly" required />
                </div>
                <div className="d-field">
                  <label htmlFor="v6-email">Email</label>
                  <input
                    id="v6-email"
                    type="email"
                    className="d-input"
                    placeholder="samira@domain.com"
                    required
                  />
                </div>
              </div>

              <button type="submit" className="d-btn d-btn--accent">
                Confirm table request →
              </button>

              {resNotice && (
                <div className="d-notice" role="status">
                  {resNotice}
                </div>
              )}
            </form>
          </div>
        </section>

        {/* Hours & Location */}
        <section id="visit" className="d-section d-section--alt">
          <div className="d-wrap v6-visit-grid">
            <div style={{ display: "grid", gap: 20 }}>
              <div>
                <span className="d-mono d-accent">VISIT US</span>
                <h2 className="d-head__title">Hours & Location</h2>
              </div>

              <div className="v6-hours">
                {HOURS.map((h) => (
                  <div key={h.day} className="v6-hours__row">
                    <strong>{h.day}</strong>
                    <span className="d-mono d-mute">{h.time}</span>
                  </div>
                ))}
              </div>

              <div style={{ display: "grid", gap: 4 }}>
                <span className="d-mono d-accent">ADDRESS</span>
                <span style={{ fontSize: 16 }}>19 Market Lane, South Quarter</span>
                <span className="d-mute" style={{ fontSize: 14 }}>
                  +353 1 555 0194 · tables@{product.slug}.example
                </span>
              </div>
            </div>

            <DemoArt
              kind="map"
              accent={product.accent}
              variant={1}
              label="19 MARKET LANE · PIN"
              aspect="4 / 3"
            />
          </div>
        </section>
      </main>

      <footer className="d-footer">
        <div className="d-wrap">
          <div className="d-footer__grid">
            <div style={{ display: "grid", gap: 10 }}>
              <span className="d-nav__brand">{product.name}</span>
              <p className="d-mute" style={{ fontSize: 14 }}>
                {product.tagline}
              </p>
            </div>
            <div className="d-footer__col">
              <h4>Dining</h4>
              <ul>
                <li><a href="#menu">Evening Menu</a></li>
                <li><a href="#reserve">Book a Table</a></li>
                <li><a href="#reserve">Private Cellar</a></li>
              </ul>
            </div>
            <div className="d-footer__col">
              <h4>Visit</h4>
              <ul>
                <li>19 Market Lane</li>
                <li>Wed–Sun · Dinner & Weekend Lunch</li>
              </ul>
            </div>
            <div className="d-footer__col">
              <h4>Enquiries</h4>
              <ul>
                <li>tables@{product.slug}.example</li>
                <li><a href="#top">Back to top ↑</a></li>
              </ul>
            </div>
          </div>
          <div className="d-footer__bottom">
            <span>© 2026 {product.name}</span>
            <span>Restaurant live demo</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
