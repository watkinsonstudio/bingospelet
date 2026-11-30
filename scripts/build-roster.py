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

# Grupper som inte finns i exporten: (namn, slug, lag-kod, ledare, spelare, koppla).
# Bara förnamn + första bokstaven. Alla räknas som 16 år och äldre. Med koppla=True
# blir en ledare samma person som en ledare med samma namn i exporten (om det bara
# finns en); annars är namnen fristående, även om samma namn finns i ett annat lag.
EXTRA_TEAMS = [
    ("Styrelsen", "styrelsen", "STYRELSEN", ["Daniel G", "Daniel W", "Emil N", "Frida L"], [], True),
    (
        "Hockey Oldboys",
        "hockey",
        "HOCKEY",
        ["Jukka K"],
        [
        "Albin P",
        "Anders N",
        "Andreas J",
        "Anton H",
        "Daniel W",
        "Erik S",
        "Henrik R",
        "Joachim H",
        "Joacim S",
        "Johan E",
        "Jonas L",
        "Juha K",
        "Kim M",
        "Krister N",
        "Kristoffer H",
        "Magnus L",
        "Magnus T",
        "Marcus K",
        "Marcus L",
        "Martin K",
        "Mathias K",
        "Mathias L",
        "Mats K",
        "Mattias A",
        "Mattias E",
        "Max W",
        "Mikael L",
        "Niclas A",
        "Nisse K",
        "Patrik J",
        "Patrik L",
        "Peter L",
        "Philip K",
        "Robert L",
        "Robert N",
        "Robin H",
        "Staffan L",
        "Tobias L",
        "Tobias S",
        ],
        False,
    ),
]

# Samma person i ett extra lag och i exporten, när namnet inte räcker för att avgöra
# det: (extra lag, namn) -> (grupp i exporten, namn).
SAME_PERSON = {
    ("Hockey Oldboys", "Joacim S"): ("F11-13", "Joacim S"),  # tränare i fotbollen, spelar hockey
}

BANDS = [(7, "a7"), (9, "a8_9"), (11, "a10_11"), (13, "a12_13"), (15, "a14_15")]


def band_for(year: int) -> str:
    age = ADVENT_YEAR - year
    return next((band for max_age, band in BANDS if age <= max_age), "a16")


def slugify(name: str) -> str:
    """Som playerKey i src/data/seed.ts: gemener, å/ä -> a, ö -> o, övrigt -> '-'."""
    s = name.lower().replace("å", "a").replace("ä", "a").replace("ö", "o")
    return "-".join("".join(c if c.isalnum() and c.isascii() else " " for c in s).split())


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
        "// uträknad från födelseåret; själva födelseåret lagras inte. person = samma person",
        "// finns i flera lag (då delar de resultat).",
        "",
        "import type { AgeBandId } from '../domain/ageBands';",
        "",
        "export interface RosterMember { name: string; role: 'player' | 'coach'; ageBand: AgeBandId; person?: string; }",
        "export interface RosterTeam { name: string; slug: string; joinCode: string; members: RosterMember[]; }",
        "",
        "export const ROSTER: RosterTeam[] = [",
    ]
    # Först alla rader per lag, sedan vilka som är samma person i flera lag.
    teams = []  # (namn, slug, kod, [(visat namn, roll, indelning, personnyckel)])
    for name, slug, code in TEAMS:
        people = sorted(groups.get(name, {}).values(), key=lambda p: (p["first"].lower(), p["last"].lower(), p["year"]))
        rows = []
        for p, shown in zip(people, display_names(people)):
            if (name, shown) in EXCLUDE:
                continue
            role = ROLE_OVERRIDES.get((name, shown), p["role"])
            band = "a16" if role == "coach" else band_for(p["year"])
            rows.append((shown, role, band, (p["first"], p["last"], p["year"])))
        teams.append((name, slug, code, rows))
    for name, slug, code, leaders, players, link in EXTRA_TEAMS:
        rows = []
        for n in leaders:
            same = {k for *_, rs in teams for shown, role, _, k in rs if shown == n and role == "coach"} if link else set()
            rows.append((n, "coach", "a16", same.pop() if len(same) == 1 else ("extra", slug, n)))
        rows += [(n, "player", "a16", ("extra", slug, n)) for n in players]
        for i, (n, role, band, _) in enumerate(rows):
            if (name, n) in SAME_PERSON:
                group, shown = SAME_PERSON[(name, n)]
                key = next(k for g, _, _, rs in teams if g == group for s_, _, _, k in rs if s_ == shown)
                rows[i] = (n, role, band, key)
        rows.sort(key=lambda r: r[0].lower())
        teams.append((name, slug, code, rows))

    # Samma person (förnamn, efternamn, födelseår) i flera lag delar resultat i appen.
    count = collections.Counter(k for *_, rows in teams for *_, k in rows)
    person_key, used = {}, set()
    for *_, rows in teams:
        for shown, _, _, k in rows:
            if count[k] > 1 and k not in person_key:
                base = slugify(shown)
                key, i = base, 2
                while key in used:
                    key, i = f"{base}-{i}", i + 1
                used.add(key)
                person_key[k] = key

    for name, slug, code, rows in teams:
        out += ["  {", f'    name: "{name}",', f'    slug: "{slug}",', f'    joinCode: "{code}",', "    members: ["]
        for shown, role, band, k in rows:
            person = f', person: "{person_key[k]}"' if k in person_key else ""
            out.append(f'      {{ name: "{shown}", role: "{role}", ageBand: "{band}"{person} }},')
        out += ["    ],", "  },"]
    out += ["];", ""]
    with open("src/data/roster.ts", "w", encoding="utf-8") as f:
        f.write("\n".join(out))
    print({name: len(groups.get(name, {})) for name, _, _ in TEAMS})


if __name__ == "__main__":
    main(sys.argv[1])
