#!/usr/bin/env python3
"""Bygger src/data/roster.ts från föreningens medlemsexport (.xlsx).

    python3 scripts/build-roster.py /sökväg/till/medlemsexport.xlsx

Exporten innehåller personnummer och ska ALDRIG checkas in. Det enda som
skrivs till roster.ts är förnamn + efternamnets första bokstav, roll och
åldersindelning (inte födelseår). Kolumner som läses: Grupp, Gruppkoppling,
Födelseår, Förnamn, Efternamn.
"""
import collections
import sys

import openpyxl

ADVENT_YEAR = 2026

# Grupp i exporten -> (slug, lag-kod). Sluggen ger lagets id och får inte ändras.
TEAMS = [
    ("F11-13", "f1113", "F1113"),
    ("F14-15", "f1415", "F1415"),
    ("F17-18", "f1718", "F1718"),
    ("P12-13", "p1213", "P1213"),
    ("P14-15", "p1415", "P1415"),
    ("P16-17", "p1617", "P1617"),
    ("P18", "p18", "P18"),
    ("P19", "fkul1819", "P19"),
    ("Herrlag", "herr", "HERR"),
    ("Skultuna IS Div 8", "div8", "DIV8"),
]

# Rättelser av exporten, per (grupp, namn som det visas i appen). Exporten gör alla
# som inte är "Aktiv" till ledare, så lagledare och liknande hamnar annars bland
# tränarna.
ROLE_OVERRIDES = {
    ("P12-13", "Charlie M"): "player",  # spelare, felinlagd som ledare
}
EXCLUDE = {
    ("P14-15", "Janina W"),
    ("P14-15", "Noela B"),
    ("Herrlag", "Daniel G"),
}

# Grupper som inte finns i exporten: (namn, slug, lag-kod, ledare). Ledarna tävlar
# i Ledartoppen och kan titta på alla lag. Bara förnamn + första bokstaven.
EXTRA_TEAMS = [
    ("Styrelsen", "styrelsen", "STYRELSEN", ["Daniel G", "Daniel W", "Emil N", "Frida L"]),
]

BANDS = [(7, "a7"), (9, "a8_9"), (11, "a10_11"), (13, "a12_13"), (15, "a14_15")]


def band_for(year: int) -> str:
    age = ADVENT_YEAR - year
    return next((band for max_age, band in BANDS if age <= max_age), "a16")


def display_names(people):
    """Förnamn + 1 bokstav; vid krock i laget 2 bokstäver; därefter siffra."""
    def name(p, letters):
        return f"{p['first']} {p['last'][:letters].capitalize() if letters > 1 else p['last'][:1].upper()}"

    names = [name(p, 1) for p in people]
    clash = {n for n, c in collections.Counter(names).items() if c > 1}
    names = [name(p, 2) if n in clash else n for p, n in zip(people, names)]
    seen = collections.Counter(names)
    counter = collections.Counter()
    out = []
    for n in names:
        if seen[n] > 1:
            counter[n] += 1
            out.append(f"{n} {counter[n]}")
        else:
            out.append(n)
    return out


def main(path: str) -> None:
    rows = list(openpyxl.load_workbook(path, read_only=True, data_only=True).active.iter_rows(values_only=True))
    header = [str(h).strip() if h else "" for h in rows[0]]
    col = {h: header.index(h) for h in ("Grupp", "Gruppkoppling", "Födelseår", "Förnamn", "Efternamn")}
    groups = collections.defaultdict(dict)
    for r in rows[1:]:
        if not r[col["Grupp"]]:
            continue
        first, last = str(r[col["Förnamn"]]).strip(), str(r[col["Efternamn"]]).strip()
        year = int(r[col["Födelseår"]])
        role = "player" if str(r[col["Gruppkoppling"]]).strip() == "Aktiv" else "coach"
        key = (first, last, year)
        prev = groups[str(r[col["Grupp"]]).strip()].get(key)
        # Samma person två gånger i ett lag (t.ex. aktiv + tränare): en rad, ledarrollen vinner.
        if prev is None or role == "coach":
            groups[str(r[col["Grupp"]]).strip()][key] = {"first": first, "last": last, "year": year, "role": role}

    unknown = set(groups) - {t[0] for t in TEAMS}
    if unknown:
        sys.exit(f"Okända grupper i exporten (lägg till i TEAMS): {sorted(unknown)}")

    out = [
        "// AUTOGENERERAD av scripts/build-roster.py från föreningens medlemsexport.",
        "// Endast förnamn + efternamnets första bokstav lagras. Vid namnkrock i samma",
        "// lag används två bokstäver; kvarstående exakt lika namn får en siffra.",
        "// Roll: 'coach' för tränare/ledare, annars 'player'. Åldersindelningen är",
        "// uträknad från födelseåret; själva födelseåret lagras inte.",
        "",
        "import type { AgeBandId } from '../domain/ageBands';",
        "",
        "export interface RosterMember { name: string; role: 'player' | 'coach'; ageBand: AgeBandId; }",
        "export interface RosterTeam { name: string; slug: string; joinCode: string; members: RosterMember[]; }",
        "",
        "export const ROSTER: RosterTeam[] = [",
    ]
    for name, slug, code in TEAMS:
        people = sorted(groups.get(name, {}).values(), key=lambda p: (p["first"].lower(), p["last"].lower(), p["year"]))
        out += ["  {", f'    name: "{name}",', f'    slug: "{slug}",', f'    joinCode: "{code}",', "    members: ["]
        for p, shown in zip(people, display_names(people)):
            if (name, shown) in EXCLUDE:
                continue
            role = ROLE_OVERRIDES.get((name, shown), p["role"])
            band = "a16" if role == "coach" else band_for(p["year"])
            out.append(f'      {{ name: "{shown}", role: "{role}", ageBand: "{band}" }},')
        out += ["    ],", "  },"]
    for name, slug, code, leaders in EXTRA_TEAMS:
        out += ["  {", f'    name: "{name}",', f'    slug: "{slug}",', f'    joinCode: "{code}",', "    members: ["]
        out += [f'      {{ name: "{n}", role: "coach", ageBand: "a16" }},' for n in leaders]
        out += ["    ],", "  },"]
    out += ["];", ""]
    with open("src/data/roster.ts", "w", encoding="utf-8") as f:
        f.write("\n".join(out))
    print({name: len(groups.get(name, {})) for name, _, _ in TEAMS})


if __name__ == "__main__":
    main(sys.argv[1])
