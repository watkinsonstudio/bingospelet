-- ============================================================================
-- Föreningens Sommarbingo + Julkalendern – grunddata
-- ============================================================================
-- AUTOGENERERAD av scripts/gen-seed-sql.ts från src/data/seed.ts – redigera
-- inte för hand, kör `npm run gen:seed-sql` i stället.
--
-- Kör efter schema.sql. Går att köra om: lag, trupper och luckornas texter
-- uppdateras, men spelarnas resultat och coachens inställningar rörs inte.
--
-- 1 klubb, 12 lag, 295 personer, 2 veckor, 50 rutor,
-- 1 adventskalender med 24 luckor.
-- ============================================================================

begin;

insert into clubs (id, name) values
  ('club-skultuna', 'Skultuna IS')
on conflict (id) do update set
  name = excluded.name;

insert into teams (id, club_id, name, join_code) values
  ('team-f1113', 'club-skultuna', 'F11-13', 'F1113'),
  ('team-f1415', 'club-skultuna', 'F14-15', 'F1415'),
  ('team-f1718', 'club-skultuna', 'F17-18', 'F1718'),
  ('team-p1213', 'club-skultuna', 'P12-13', 'P1213'),
  ('team-p1415', 'club-skultuna', 'P14-15', 'P1415'),
  ('team-p1617', 'club-skultuna', 'P16-17', 'P1617'),
  ('team-p18', 'club-skultuna', 'P18', 'P18'),
  ('team-fkul1819', 'club-skultuna', 'P19', 'P19'),
  ('team-herr', 'club-skultuna', 'Herrlag', 'HERR'),
  ('team-div8', 'club-skultuna', 'Skultuna IS Div 8', 'DIV8'),
  ('team-styrelsen', 'club-skultuna', 'Styrelsen', 'STYRELSEN'),
  ('team-hockey', 'club-skultuna', 'Hockey Oldboys', 'HOCKEY')
on conflict (id) do update set
  club_id = excluded.club_id,
  name = excluded.name,
  join_code = excluded.join_code;

insert into players (id, team_id, first_name, color, role, age_band) values
  ('p-f1113-adnan-b', 'team-f1113', 'Adnan B', '#475569', 'coach', 'a16'),
  ('p-f1113-alva-h', 'team-f1113', 'Alva H', '#e11d48', 'player', 'a14_15'),
  ('p-f1113-amran-a', 'team-f1113', 'Amran A', '#2563eb', 'player', 'a14_15'),
  ('p-f1113-asmaa-a', 'team-f1113', 'Asmaa A', '#16a34a', 'player', 'a14_15'),
  ('p-f1113-elvira-p', 'team-f1113', 'Elvira P', '#475569', 'coach', 'a16'),
  ('p-f1113-emmie-k', 'team-f1113', 'Emmie K', '#d97706', 'player', 'a12_13'),
  ('p-f1113-erblina-b', 'team-f1113', 'Erblina B', '#7c3aed', 'player', 'a16'),
  ('p-f1113-harerta-b', 'team-f1113', 'Harerta B', '#0891b2', 'player', 'a14_15'),
  ('p-f1113-indra-f', 'team-f1113', 'Indra F', '#db2777', 'player', 'a12_13'),
  ('p-f1113-jennifer-k', 'team-f1113', 'Jennifer K', '#65a30d', 'player', 'a16'),
  ('p-f1113-joacim-s', 'team-f1113', 'Joacim S', '#475569', 'coach', 'a16'),
  ('p-f1113-julia-f', 'team-f1113', 'Julia F', '#c026d3', 'player', 'a14_15'),
  ('p-f1113-linda-b', 'team-f1113', 'Linda B', '#e11d48', 'player', 'a14_15'),
  ('p-f1113-mimmi-p', 'team-f1113', 'Mimmi P', '#2563eb', 'player', 'a14_15'),
  ('p-f1113-mona-m', 'team-f1113', 'Mona M', '#16a34a', 'player', 'a16'),
  ('p-f1113-neila-b', 'team-f1113', 'Neila B', '#d97706', 'player', 'a14_15'),
  ('p-f1113-olga-h', 'team-f1113', 'Olga H', '#7c3aed', 'player', 'a14_15'),
  ('p-f1113-richard-k', 'team-f1113', 'Richard K', '#475569', 'coach', 'a16'),
  ('p-f1113-sahra-h', 'team-f1113', 'Sahra H', '#0891b2', 'player', 'a12_13'),
  ('p-f1113-tindra-s', 'team-f1113', 'Tindra S', '#db2777', 'player', 'a12_13'),
  ('p-f1415-adelle-h', 'team-f1415', 'Adelle H', '#e11d48', 'player', 'a10_11'),
  ('p-f1415-ebba-l', 'team-f1415', 'Ebba L', '#2563eb', 'player', 'a12_13'),
  ('p-f1415-ella-l', 'team-f1415', 'Ella L', '#16a34a', 'player', 'a10_11'),
  ('p-f1415-elvira-h', 'team-f1415', 'Elvira H', '#d97706', 'player', 'a10_11'),
  ('p-f1415-filippa-h', 'team-f1415', 'Filippa H', '#7c3aed', 'player', 'a12_13'),
  ('p-f1415-freja-e', 'team-f1415', 'Freja E', '#0891b2', 'player', 'a10_11'),
  ('p-f1415-heyli-k', 'team-f1415', 'Heyli K', '#db2777', 'player', 'a10_11'),
  ('p-f1415-ida-e', 'team-f1415', 'Ida E', '#475569', 'coach', 'a16'),
  ('p-f1415-iklas-m', 'team-f1415', 'Iklas M', '#65a30d', 'player', 'a10_11'),
  ('p-f1415-iman-o', 'team-f1415', 'Iman O', '#c026d3', 'player', 'a12_13'),
  ('p-f1415-jamiila-m', 'team-f1415', 'Jamiila M', '#e11d48', 'player', 'a10_11'),
  ('p-f1415-johanna-j', 'team-f1415', 'Johanna J', '#475569', 'coach', 'a16'),
  ('p-f1415-jonatan-s', 'team-f1415', 'Jonatan S', '#475569', 'coach', 'a16'),
  ('p-f1415-junie-f', 'team-f1415', 'Junie F', '#2563eb', 'player', 'a12_13'),
  ('p-f1415-lea-k', 'team-f1415', 'Lea K', '#16a34a', 'player', 'a12_13'),
  ('p-f1415-lillie-j', 'team-f1415', 'Lillie J', '#d97706', 'player', 'a10_11'),
  ('p-f1415-lilo-n', 'team-f1415', 'Lilo N', '#7c3aed', 'player', 'a10_11'),
  ('p-f1415-lovelia-o', 'team-f1415', 'Lovelia O', '#0891b2', 'player', 'a10_11'),
  ('p-f1415-marina-e', 'team-f1415', 'Marina E', '#475569', 'coach', 'a16'),
  ('p-f1415-meggie-l', 'team-f1415', 'Meggie L', '#db2777', 'player', 'a12_13'),
  ('p-f1415-meja-b', 'team-f1415', 'Meja B', '#65a30d', 'player', 'a10_11'),
  ('p-f1415-molly-p', 'team-f1415', 'Molly P', '#c026d3', 'player', 'a10_11'),
  ('p-f1415-molly-w', 'team-f1415', 'Molly W', '#e11d48', 'player', 'a12_13'),
  ('p-f1415-nura-s', 'team-f1415', 'Nura S', '#2563eb', 'player', 'a10_11'),
  ('p-f1415-ronya-s', 'team-f1415', 'Ronya S', '#16a34a', 'player', 'a12_13'),
  ('p-f1415-salma-a', 'team-f1415', 'Salma A', '#d97706', 'player', 'a10_11'),
  ('p-f1415-shani-a', 'team-f1415', 'Shani A', '#7c3aed', 'player', 'a10_11'),
  ('p-f1415-sihaam-a', 'team-f1415', 'Sihaam A', '#0891b2', 'player', 'a8_9'),
  ('p-f1415-sofia-s', 'team-f1415', 'Sofia S', '#db2777', 'player', 'a10_11'),
  ('p-f1718-alva-h', 'team-f1718', 'Alva H', '#e11d48', 'player', 'a8_9'),
  ('p-f1718-arsema-k', 'team-f1718', 'Arsema K', '#2563eb', 'player', 'a8_9'),
  ('p-f1718-betlehem-f', 'team-f1718', 'Betlehem F', '#16a34a', 'player', 'a8_9'),
  ('p-f1718-betlehem-teame-t', 'team-f1718', 'Betlehem Teame T', '#d97706', 'player', 'a8_9'),
  ('p-f1718-caroline-e', 'team-f1718', 'Caroline E', '#475569', 'coach', 'a16'),
  ('p-f1718-daniel-w', 'team-f1718', 'Daniel W', '#475569', 'coach', 'a16'),
  ('p-f1718-ellie-k', 'team-f1718', 'Ellie K', '#7c3aed', 'player', 'a8_9'),
  ('p-f1718-frida-h', 'team-f1718', 'Frida H', '#0891b2', 'player', 'a8_9'),
  ('p-f1718-hilma-d', 'team-f1718', 'Hilma D', '#db2777', 'player', 'a8_9'),
  ('p-f1718-inez-c', 'team-f1718', 'Inez C', '#65a30d', 'player', 'a8_9'),
  ('p-f1718-joacim-s', 'team-f1718', 'Joacim S', '#475569', 'coach', 'a16'),
  ('p-f1718-leona-m', 'team-f1718', 'Leona M', '#c026d3', 'player', 'a8_9'),
  ('p-f1718-leonora-c', 'team-f1718', 'Leonora C', '#475569', 'coach', 'a16'),
  ('p-f1718-maja-s', 'team-f1718', 'Maja S', '#e11d48', 'player', 'a8_9'),
  ('p-f1718-minova-h', 'team-f1718', 'Minova H', '#2563eb', 'player', 'a8_9'),
  ('p-f1718-nadia-zawadi-m', 'team-f1718', 'Nadia Zawadi M', '#16a34a', 'player', 'a8_9'),
  ('p-f1718-olivia-s', 'team-f1718', 'Olivia S', '#d97706', 'player', 'a7'),
  ('p-f1718-signe-w', 'team-f1718', 'Signe W', '#7c3aed', 'player', 'a8_9'),
  ('p-f1718-stella-li', 'team-f1718', 'Stella Li', '#0891b2', 'player', 'a8_9'),
  ('p-f1718-stella-lo', 'team-f1718', 'Stella Lö', '#db2777', 'player', 'a8_9'),
  ('p-f1718-stephanie-f', 'team-f1718', 'Stephanie F', '#65a30d', 'player', 'a8_9'),
  ('p-f1718-wilma-s', 'team-f1718', 'Wilma S', '#c026d3', 'player', 'a8_9'),
  ('p-p1213-abel-a', 'team-p1213', 'Abel A', '#e11d48', 'player', 'a14_15'),
  ('p-p1213-albin-l', 'team-p1213', 'Albin L', '#2563eb', 'player', 'a12_13'),
  ('p-p1213-charlie-m', 'team-p1213', 'Charlie M', '#16a34a', 'player', 'a12_13'),
  ('p-p1213-dawit-a', 'team-p1213', 'Dawit A', '#d97706', 'player', 'a14_15'),
  ('p-p1213-dean-t', 'team-p1213', 'Dean T', '#7c3aed', 'player', 'a12_13'),
  ('p-p1213-eman-y', 'team-p1213', 'EMAN Y', '#0891b2', 'player', 'a12_13'),
  ('p-p1213-emil-n', 'team-p1213', 'Emil N', '#475569', 'coach', 'a16'),
  ('p-p1213-felix-l', 'team-p1213', 'Felix L', '#db2777', 'player', 'a12_13'),
  ('p-p1213-ilyas-h', 'team-p1213', 'Ilyas H', '#65a30d', 'player', 'a14_15'),
  ('p-p1213-jabriil-m', 'team-p1213', 'Jabriil M', '#c026d3', 'player', 'a14_15'),
  ('p-p1213-kamil-h', 'team-p1213', 'Kamil H', '#e11d48', 'player', 'a14_15'),
  ('p-p1213-kian-h', 'team-p1213', 'Kian H', '#2563eb', 'player', 'a12_13'),
  ('p-p1213-lawand-m', 'team-p1213', 'Lawand M', '#16a34a', 'player', 'a12_13'),
  ('p-p1213-liam-s', 'team-p1213', 'Liam S', '#d97706', 'player', 'a14_15'),
  ('p-p1213-masud-a', 'team-p1213', 'Masud A', '#475569', 'coach', 'a16'),
  ('p-p1213-melvin-f', 'team-p1213', 'Melvin F', '#7c3aed', 'player', 'a14_15'),
  ('p-p1213-muligeta-t', 'team-p1213', 'Muligeta T', '#0891b2', 'player', 'a14_15'),
  ('p-p1213-mans-j', 'team-p1213', 'Måns J', '#475569', 'coach', 'a16'),
  ('p-p1213-nawa-g', 'team-p1213', 'Nawa G', '#db2777', 'player', 'a12_13'),
  ('p-p1213-oliver-n', 'team-p1213', 'Oliver N', '#65a30d', 'player', 'a14_15'),
  ('p-p1213-saad-a', 'team-p1213', 'Saad A', '#c026d3', 'player', 'a12_13'),
  ('p-p1213-sadra-r', 'team-p1213', 'Sadra R', '#e11d48', 'player', 'a14_15'),
  ('p-p1213-vide-h', 'team-p1213', 'Vide H', '#2563eb', 'player', 'a12_13'),
  ('p-p1415-abdiaziz-m', 'team-p1415', 'Abdiaziz M', '#e11d48', 'player', 'a12_13'),
  ('p-p1415-abdisalam-m', 'team-p1415', 'Abdisalam M', '#2563eb', 'player', 'a12_13'),
  ('p-p1415-abu-t', 'team-p1415', 'Abu T', '#16a34a', 'player', 'a12_13'),
  ('p-p1415-ahmed-a', 'team-p1415', 'Ahmed A', '#d97706', 'player', 'a12_13'),
  ('p-p1415-benjamin-s', 'team-p1415', 'Benjamin S', '#7c3aed', 'player', 'a10_11'),
  ('p-p1415-casper-m', 'team-p1415', 'Casper M', '#0891b2', 'player', 'a12_13'),
  ('p-p1415-charlie-n', 'team-p1415', 'Charlie N', '#db2777', 'player', 'a10_11'),
  ('p-p1415-daniel-w', 'team-p1415', 'Daniel W', '#475569', 'coach', 'a16'),
  ('p-p1415-deysem-i', 'team-p1415', 'Deysem I', '#65a30d', 'player', 'a10_11'),
  ('p-p1415-edwin-w', 'team-p1415', 'Edwin W', '#c026d3', 'player', 'a10_11'),
  ('p-p1415-eldad-m', 'team-p1415', 'Eldad M', '#e11d48', 'player', 'a10_11'),
  ('p-p1415-elias-l', 'team-p1415', 'Elias L', '#2563eb', 'player', 'a12_13'),
  ('p-p1415-elias-n', 'team-p1415', 'Elias N', '#16a34a', 'player', 'a10_11'),
  ('p-p1415-eliaz-w', 'team-p1415', 'Eliaz W', '#d97706', 'player', 'a10_11'),
  ('p-p1415-elton-w', 'team-p1415', 'Elton W', '#7c3aed', 'player', 'a12_13'),
  ('p-p1415-imran-e', 'team-p1415', 'Imran E', '#0891b2', 'player', 'a12_13'),
  ('p-p1415-isak-e', 'team-p1415', 'Isak E', '#db2777', 'player', 'a10_11'),
  ('p-p1415-jaabir-m', 'team-p1415', 'Jaabir M', '#65a30d', 'player', 'a12_13'),
  ('p-p1415-jamal-m', 'team-p1415', 'Jamal M', '#c026d3', 'player', 'a10_11'),
  ('p-p1415-jonas-b', 'team-p1415', 'Jonas B', '#475569', 'coach', 'a16'),
  ('p-p1415-jonathan-b', 'team-p1415', 'Jonathan B', '#e11d48', 'player', 'a12_13'),
  ('p-p1415-liam-l', 'team-p1415', 'Liam L', '#2563eb', 'player', 'a10_11'),
  ('p-p1415-marcus-l', 'team-p1415', 'Marcus L', '#475569', 'coach', 'a16'),
  ('p-p1415-max-j', 'team-p1415', 'Max J', '#16a34a', 'player', 'a10_11'),
  ('p-p1415-meral-w', 'team-p1415', 'Meral W', '#475569', 'coach', 'a16'),
  ('p-p1415-mikael-s', 'team-p1415', 'Mikael S', '#475569', 'coach', 'a16'),
  ('p-p1415-milo-w', 'team-p1415', 'Milo W', '#d97706', 'player', 'a12_13'),
  ('p-p1415-noah-s', 'team-p1415', 'Noah S', '#7c3aed', 'player', 'a12_13'),
  ('p-p1415-oliver-o', 'team-p1415', 'Oliver Ö', '#0891b2', 'player', 'a10_11'),
  ('p-p1415-oskar-l', 'team-p1415', 'Oskar L', '#db2777', 'player', 'a12_13'),
  ('p-p1415-roberto-c', 'team-p1415', 'Roberto C', '#65a30d', 'player', 'a12_13'),
  ('p-p1415-rustemcudi-i', 'team-p1415', 'Rustemcudi I', '#c026d3', 'player', 'a12_13'),
  ('p-p1415-samuel-s', 'team-p1415', 'Samuel S', '#e11d48', 'player', 'a12_13'),
  ('p-p1415-sigge-b', 'team-p1415', 'Sigge B', '#2563eb', 'player', 'a12_13'),
  ('p-p1415-ville-n', 'team-p1415', 'Ville N', '#475569', 'coach', 'a16'),
  ('p-p1415-vincent-e', 'team-p1415', 'Vincent E', '#16a34a', 'player', 'a12_13'),
  ('p-p1415-waled-s', 'team-p1415', 'Waled S', '#d97706', 'player', 'a12_13'),
  ('p-p1415-yared-a', 'team-p1415', 'Yared A', '#7c3aed', 'player', 'a10_11'),
  ('p-p1415-yasir-h', 'team-p1415', 'Yasir H', '#0891b2', 'player', 'a10_11'),
  ('p-p1415-yohannes-h', 'team-p1415', 'Yohannes H', '#db2777', 'player', 'a12_13'),
  ('p-p1415-yousef-m', 'team-p1415', 'Yousef M', '#65a30d', 'player', 'a12_13'),
  ('p-p1415-zack-a', 'team-p1415', 'Zack Å', '#c026d3', 'player', 'a12_13'),
  ('p-p1415-zandra-e', 'team-p1415', 'Zandra E', '#475569', 'coach', 'a16'),
  ('p-p1617-ahmed-o', 'team-p1617', 'Ahmed O', '#e11d48', 'player', 'a10_11'),
  ('p-p1617-ahmed-y', 'team-p1617', 'Ahmed Y', '#2563eb', 'player', 'a10_11'),
  ('p-p1617-alexandra-g', 'team-p1617', 'Alexandra G', '#475569', 'coach', 'a16'),
  ('p-p1617-amanda-j', 'team-p1617', 'Amanda J', '#475569', 'coach', 'a16'),
  ('p-p1617-anders-j', 'team-p1617', 'Anders J', '#475569', 'coach', 'a16'),
  ('p-p1617-bruk-b', 'team-p1617', 'Bruk B', '#16a34a', 'player', 'a8_9'),
  ('p-p1617-elias-j', 'team-p1617', 'Elias J', '#d97706', 'player', 'a8_9'),
  ('p-p1617-emir-a', 'team-p1617', 'Emir A', '#7c3aed', 'player', 'a10_11'),
  ('p-p1617-erblin-b', 'team-p1617', 'Erblin B', '#0891b2', 'player', 'a10_11'),
  ('p-p1617-folke-g', 'team-p1617', 'Folke G', '#db2777', 'player', 'a8_9'),
  ('p-p1617-harry-g', 'team-p1617', 'Harry G', '#65a30d', 'player', 'a8_9'),
  ('p-p1617-hugo-j', 'team-p1617', 'Hugo J', '#c026d3', 'player', 'a8_9'),
  ('p-p1617-hyab-awet-t', 'team-p1617', 'Hyab Awet T', '#e11d48', 'player', 'a8_9'),
  ('p-p1617-ian-a', 'team-p1617', 'Ian A', '#2563eb', 'player', 'a8_9'),
  ('p-p1617-isaac-n', 'team-p1617', 'Isaac N', '#16a34a', 'player', 'a8_9'),
  ('p-p1617-jesper-p', 'team-p1617', 'Jesper P', '#475569', 'coach', 'a16'),
  ('p-p1617-julen-o', 'team-p1617', 'Julen O', '#d97706', 'player', 'a10_11'),
  ('p-p1617-kabher-w', 'team-p1617', 'Kabher W', '#7c3aed', 'player', 'a8_9'),
  ('p-p1617-klint-b', 'team-p1617', 'Klint B', '#0891b2', 'player', 'a8_9'),
  ('p-p1617-lamiek-d', 'team-p1617', 'Lamiek D', '#db2777', 'player', 'a8_9'),
  ('p-p1617-levis-l', 'team-p1617', 'Levis L', '#65a30d', 'player', 'a8_9'),
  ('p-p1617-liam-s', 'team-p1617', 'Liam S', '#c026d3', 'player', 'a8_9'),
  ('p-p1617-lucas-l', 'team-p1617', 'Lucas L', '#e11d48', 'player', 'a8_9'),
  ('p-p1617-max-s', 'team-p1617', 'Max S', '#2563eb', 'player', 'a10_11'),
  ('p-p1617-melwin-k', 'team-p1617', 'Melwin K', '#16a34a', 'player', 'a10_11'),
  ('p-p1617-mikele-d', 'team-p1617', 'Mikele D', '#d97706', 'player', 'a10_11'),
  ('p-p1617-milian-k', 'team-p1617', 'Milian K', '#7c3aed', 'player', 'a10_11'),
  ('p-p1617-oliver-g', 'team-p1617', 'Oliver G', '#0891b2', 'player', 'a8_9'),
  ('p-p1617-sebastian-d', 'team-p1617', 'Sebastian D', '#db2777', 'player', 'a10_11'),
  ('p-p1617-victor-h', 'team-p1617', 'Victor H', '#65a30d', 'player', 'a10_11'),
  ('p-p1617-vilder-w', 'team-p1617', 'Vilder W', '#c026d3', 'player', 'a8_9'),
  ('p-p1617-yonatan-f', 'team-p1617', 'Yonatan F', '#e11d48', 'player', 'a8_9'),
  ('p-p1617-zhni-r', 'team-p1617', 'Zhni R', '#2563eb', 'player', 'a8_9'),
  ('p-p18-alfred-w', 'team-p18', 'Alfred W', '#e11d48', 'player', 'a8_9'),
  ('p-p18-edvin-w', 'team-p18', 'Edvin W', '#2563eb', 'player', 'a8_9'),
  ('p-p18-erik-w', 'team-p18', 'Erik W', '#475569', 'coach', 'a16'),
  ('p-p18-kean-k', 'team-p18', 'Kean K', '#16a34a', 'player', 'a8_9'),
  ('p-p18-loui-a', 'team-p18', 'Loui Å', '#d97706', 'player', 'a8_9'),
  ('p-p18-markos-a', 'team-p18', 'Markos A', '#7c3aed', 'player', 'a8_9'),
  ('p-p18-mans-h', 'team-p18', 'Måns H', '#0891b2', 'player', 'a8_9'),
  ('p-p18-noah-y', 'team-p18', 'Noah Y', '#db2777', 'player', 'a8_9'),
  ('p-p18-robin-a', 'team-p18', 'Robin Å', '#475569', 'coach', 'a16'),
  ('p-p18-viking-w', 'team-p18', 'Viking W', '#65a30d', 'player', 'a8_9'),
  ('p-fkul1819-abdiwaasac-m', 'team-fkul1819', 'Abdiwaasac M', '#e11d48', 'player', 'a7'),
  ('p-fkul1819-abukar-a', 'team-fkul1819', 'Abukar A', '#2563eb', 'player', 'a8_9'),
  ('p-fkul1819-alvin-s', 'team-fkul1819', 'Alvin S', '#16a34a', 'player', 'a7'),
  ('p-fkul1819-bob-a', 'team-fkul1819', 'Bob A', '#d97706', 'player', 'a7'),
  ('p-fkul1819-collin-s', 'team-fkul1819', 'Collin S', '#7c3aed', 'player', 'a8_9'),
  ('p-fkul1819-cornelis-k', 'team-fkul1819', 'Cornelis K', '#0891b2', 'player', 'a7'),
  ('p-fkul1819-elise-k', 'team-fkul1819', 'Elise K', '#db2777', 'player', 'a7'),
  ('p-fkul1819-elton-b', 'team-fkul1819', 'Elton B', '#65a30d', 'player', 'a7'),
  ('p-fkul1819-emil-j', 'team-fkul1819', 'Emil J', '#c026d3', 'player', 'a7'),
  ('p-fkul1819-harry-g', 'team-fkul1819', 'Harry G', '#e11d48', 'player', 'a7'),
  ('p-fkul1819-ilon-f', 'team-fkul1819', 'Ilon F', '#2563eb', 'player', 'a7'),
  ('p-fkul1819-jordan-m', 'team-fkul1819', 'Jordan M', '#16a34a', 'player', 'a7'),
  ('p-fkul1819-ludwig-w', 'team-fkul1819', 'Ludwig W', '#d97706', 'player', 'a7'),
  ('p-fkul1819-matteo-c', 'team-fkul1819', 'Matteo C', '#7c3aed', 'player', 'a7'),
  ('p-fkul1819-nils-h', 'team-fkul1819', 'Nils H', '#0891b2', 'player', 'a7'),
  ('p-fkul1819-nimrod-w', 'team-fkul1819', 'Nimrod W', '#db2777', 'player', 'a7'),
  ('p-fkul1819-peter-k', 'team-fkul1819', 'Peter K', '#475569', 'coach', 'a16'),
  ('p-fkul1819-sixten-s', 'team-fkul1819', 'Sixten S', '#65a30d', 'player', 'a7'),
  ('p-fkul1819-ted-l', 'team-fkul1819', 'Ted L', '#c026d3', 'player', 'a7'),
  ('p-fkul1819-viggo-s', 'team-fkul1819', 'Viggo S', '#e11d48', 'player', 'a7'),
  ('p-fkul1819-yuel-f', 'team-fkul1819', 'Yuel F', '#2563eb', 'player', 'a7'),
  ('p-herr-adam-h', 'team-herr', 'Adam H', '#e11d48', 'player', 'a16'),
  ('p-herr-adnan-b', 'team-herr', 'Adnan B', '#2563eb', 'player', 'a16'),
  ('p-herr-ahmed-a', 'team-herr', 'Ahmed A', '#16a34a', 'player', 'a16'),
  ('p-herr-arne-j', 'team-herr', 'Arne J', '#475569', 'coach', 'a16'),
  ('p-herr-arvid-p', 'team-herr', 'Arvid P', '#d97706', 'player', 'a16'),
  ('p-herr-axel-p', 'team-herr', 'Axel P', '#7c3aed', 'player', 'a16'),
  ('p-herr-burhan-k', 'team-herr', 'Burhan K', '#0891b2', 'player', 'a16'),
  ('p-herr-david-j', 'team-herr', 'David J', '#db2777', 'player', 'a16'),
  ('p-herr-gewra-m', 'team-herr', 'Gewra M', '#65a30d', 'player', 'a16'),
  ('p-herr-ismail-a', 'team-herr', 'Ismail A', '#c026d3', 'player', 'a16'),
  ('p-herr-jacob-l', 'team-herr', 'Jacob L', '#e11d48', 'player', 'a16'),
  ('p-herr-jesper-j', 'team-herr', 'Jesper J', '#475569', 'coach', 'a16'),
  ('p-herr-kewin-r', 'team-herr', 'Kewin R', '#2563eb', 'player', 'a16'),
  ('p-herr-liam-r', 'team-herr', 'Liam R', '#16a34a', 'player', 'a16'),
  ('p-herr-lucas-p', 'team-herr', 'Lucas P', '#d97706', 'player', 'a16'),
  ('p-herr-mahdi-e', 'team-herr', 'Mahdi E', '#7c3aed', 'player', 'a16'),
  ('p-herr-martin-r', 'team-herr', 'Martin R', '#0891b2', 'player', 'a16'),
  ('p-herr-mohammad-s', 'team-herr', 'Mohammad S', '#db2777', 'player', 'a16'),
  ('p-herr-mans-j', 'team-herr', 'Måns J', '#65a30d', 'player', 'a16'),
  ('p-herr-qerim-b', 'team-herr', 'Qerim B', '#c026d3', 'player', 'a16'),
  ('p-herr-robin-c', 'team-herr', 'Robin C', '#e11d48', 'player', 'a16'),
  ('p-herr-sebastian-s', 'team-herr', 'Sebastian S', '#2563eb', 'player', 'a16'),
  ('p-herr-suriya-g', 'team-herr', 'Suriya G', '#16a34a', 'player', 'a16'),
  ('p-herr-thomas-g', 'team-herr', 'Thomas G', '#d97706', 'player', 'a16'),
  ('p-herr-tom-w', 'team-herr', 'Tom W', '#7c3aed', 'player', 'a16'),
  ('p-herr-william-w', 'team-herr', 'William W', '#0891b2', 'player', 'a16'),
  ('p-div8-abdul-hadi-a', 'team-div8', 'Abdul Hadi A', '#e11d48', 'player', 'a16'),
  ('p-div8-abdullahi-a', 'team-div8', 'Abdullahi A', '#475569', 'coach', 'a16'),
  ('p-div8-alvin-e', 'team-div8', 'Alvin E', '#2563eb', 'player', 'a16'),
  ('p-div8-amin-o', 'team-div8', 'Amin O', '#16a34a', 'player', 'a16'),
  ('p-div8-erik-s', 'team-div8', 'Erik S', '#d97706', 'player', 'a16'),
  ('p-div8-eugeel-a', 'team-div8', 'Eugeel A', '#7c3aed', 'player', 'a16'),
  ('p-div8-gewra-m', 'team-div8', 'Gewra M', '#0891b2', 'player', 'a16'),
  ('p-div8-hassan-m', 'team-div8', 'Hassan M', '#db2777', 'player', 'a16'),
  ('p-div8-jonatan-s', 'team-div8', 'Jonatan S', '#65a30d', 'player', 'a16'),
  ('p-div8-masud-a', 'team-div8', 'Masud A', '#c026d3', 'player', 'a16'),
  ('p-div8-mohamed-a', 'team-div8', 'Mohamed A', '#e11d48', 'player', 'a16'),
  ('p-div8-mohamed-ha-1', 'team-div8', 'Mohamed Ha 1', '#2563eb', 'player', 'a16'),
  ('p-div8-mohamed-ha-2', 'team-div8', 'Mohamed Ha 2', '#16a34a', 'player', 'a16'),
  ('p-div8-mohamed-s', 'team-div8', 'Mohamed S', '#d97706', 'player', 'a16'),
  ('p-div8-mohamed-y', 'team-div8', 'Mohamed Y', '#7c3aed', 'player', 'a16'),
  ('p-div8-mans-j', 'team-div8', 'Måns J', '#0891b2', 'player', 'a16'),
  ('p-div8-naod-a', 'team-div8', 'Naod A', '#db2777', 'player', 'a16'),
  ('p-div8-pontus-c', 'team-div8', 'Pontus C', '#65a30d', 'player', 'a16'),
  ('p-div8-qerim-b', 'team-div8', 'Qerim B', '#c026d3', 'player', 'a16'),
  ('p-div8-samuel-s', 'team-div8', 'Samuel S', '#e11d48', 'player', 'a16'),
  ('p-div8-suheyb-m', 'team-div8', 'Suheyb M', '#2563eb', 'player', 'a16'),
  ('p-div8-yahya-h', 'team-div8', 'Yahya H', '#16a34a', 'player', 'a16'),
  ('p-div8-zakaria-a', 'team-div8', 'Zakaria A', '#d97706', 'player', 'a16'),
  ('p-div8-zeth-p', 'team-div8', 'Zeth P', '#7c3aed', 'player', 'a16'),
  ('p-styrelsen-daniel-g', 'team-styrelsen', 'Daniel G', '#475569', 'coach', 'a16'),
  ('p-styrelsen-daniel-w', 'team-styrelsen', 'Daniel W', '#475569', 'coach', 'a16'),
  ('p-styrelsen-emil-n', 'team-styrelsen', 'Emil N', '#475569', 'coach', 'a16'),
  ('p-styrelsen-frida-l', 'team-styrelsen', 'Frida L', '#475569', 'coach', 'a16'),
  ('p-hockey-albin-p', 'team-hockey', 'Albin P', '#e11d48', 'player', 'a16'),
  ('p-hockey-anders-n', 'team-hockey', 'Anders N', '#2563eb', 'player', 'a16'),
  ('p-hockey-andreas-j', 'team-hockey', 'Andreas J', '#16a34a', 'player', 'a16'),
  ('p-hockey-anton-h', 'team-hockey', 'Anton H', '#d97706', 'player', 'a16'),
  ('p-hockey-daniel-w', 'team-hockey', 'Daniel W', '#7c3aed', 'player', 'a16'),
  ('p-hockey-erik-s', 'team-hockey', 'Erik S', '#0891b2', 'player', 'a16'),
  ('p-hockey-henrik-r', 'team-hockey', 'Henrik R', '#db2777', 'player', 'a16'),
  ('p-hockey-joachim-h', 'team-hockey', 'Joachim H', '#65a30d', 'player', 'a16'),
  ('p-hockey-joacim-s', 'team-hockey', 'Joacim S', '#c026d3', 'player', 'a16'),
  ('p-hockey-johan-e', 'team-hockey', 'Johan E', '#e11d48', 'player', 'a16'),
  ('p-hockey-jonas-l', 'team-hockey', 'Jonas L', '#2563eb', 'player', 'a16'),
  ('p-hockey-juha-k', 'team-hockey', 'Juha K', '#16a34a', 'player', 'a16'),
  ('p-hockey-jukka-k', 'team-hockey', 'Jukka K', '#475569', 'coach', 'a16'),
  ('p-hockey-kim-m', 'team-hockey', 'Kim M', '#d97706', 'player', 'a16'),
  ('p-hockey-krister-n', 'team-hockey', 'Krister N', '#7c3aed', 'player', 'a16'),
  ('p-hockey-kristoffer-h', 'team-hockey', 'Kristoffer H', '#0891b2', 'player', 'a16'),
  ('p-hockey-magnus-l', 'team-hockey', 'Magnus L', '#db2777', 'player', 'a16'),
  ('p-hockey-magnus-t', 'team-hockey', 'Magnus T', '#65a30d', 'player', 'a16'),
  ('p-hockey-marcus-k', 'team-hockey', 'Marcus K', '#c026d3', 'player', 'a16'),
  ('p-hockey-marcus-l', 'team-hockey', 'Marcus L', '#e11d48', 'player', 'a16'),
  ('p-hockey-martin-k', 'team-hockey', 'Martin K', '#2563eb', 'player', 'a16'),
  ('p-hockey-mathias-k', 'team-hockey', 'Mathias K', '#16a34a', 'player', 'a16'),
  ('p-hockey-mathias-l', 'team-hockey', 'Mathias L', '#d97706', 'player', 'a16'),
  ('p-hockey-mats-k', 'team-hockey', 'Mats K', '#7c3aed', 'player', 'a16'),
  ('p-hockey-mattias-a', 'team-hockey', 'Mattias A', '#0891b2', 'player', 'a16'),
  ('p-hockey-mattias-e', 'team-hockey', 'Mattias E', '#db2777', 'player', 'a16'),
  ('p-hockey-max-w', 'team-hockey', 'Max W', '#65a30d', 'player', 'a16'),
  ('p-hockey-mikael-l', 'team-hockey', 'Mikael L', '#c026d3', 'player', 'a16'),
  ('p-hockey-niclas-a', 'team-hockey', 'Niclas A', '#e11d48', 'player', 'a16'),
  ('p-hockey-nisse-k', 'team-hockey', 'Nisse K', '#2563eb', 'player', 'a16'),
  ('p-hockey-patrik-j', 'team-hockey', 'Patrik J', '#16a34a', 'player', 'a16'),
  ('p-hockey-patrik-l', 'team-hockey', 'Patrik L', '#d97706', 'player', 'a16'),
  ('p-hockey-peter-l', 'team-hockey', 'Peter L', '#7c3aed', 'player', 'a16'),
  ('p-hockey-philip-k', 'team-hockey', 'Philip K', '#0891b2', 'player', 'a16'),
  ('p-hockey-robert-l', 'team-hockey', 'Robert L', '#db2777', 'player', 'a16'),
  ('p-hockey-robert-n', 'team-hockey', 'Robert N', '#65a30d', 'player', 'a16'),
  ('p-hockey-robin-h', 'team-hockey', 'Robin H', '#c026d3', 'player', 'a16'),
  ('p-hockey-staffan-l', 'team-hockey', 'Staffan L', '#e11d48', 'player', 'a16'),
  ('p-hockey-tobias-l', 'team-hockey', 'Tobias L', '#2563eb', 'player', 'a16'),
  ('p-hockey-tobias-s', 'team-hockey', 'Tobias S', '#16a34a', 'player', 'a16')
on conflict (id) do update set
  team_id = excluded.team_id,
  first_name = excluded.first_name,
  color = excluded.color,
  role = excluded.role;

insert into team_settings (team_id) values
  ('team-f1113'),
  ('team-f1415'),
  ('team-f1718'),
  ('team-p1213'),
  ('team-p1415'),
  ('team-p1617'),
  ('team-p18'),
  ('team-fkul1819'),
  ('team-herr'),
  ('team-div8'),
  ('team-styrelsen'),
  ('team-hockey')
on conflict (team_id) do nothing;

insert into weeks (id, team_id, club_id, week_number, theme, date_range, status) values
  ('week-teknik', null, 'club-skultuna', 27, 'Teknikveckan', '29 juni–5 juli', 'archived'),
  ('week-kondition', null, 'club-skultuna', 28, 'Kondition & VM', '6–12 juli', 'active')
on conflict (id) do nothing;

insert into tasks (id, week_id, cell_index, title, level_easy_text, level_medium_text, level_hard_text, animation_url) values
  ('week-kondition-t0', 'week-kondition', 0, 'Jonglering', '5 i rad', '20 i rad', '50 i rad utan att tappa', null),
  ('week-kondition-t1', 'week-kondition', 1, 'Touch mot vägg', '50 touchar', '100 touchar, insida båda fötter', '200 touchar på 2 min utan paus', null),
  ('week-kondition-t2', 'week-kondition', 2, 'Nick', '5 nickar mot vägg', '15 nickar i rad med kompis', '30 nickar i rad, styr mot mål', null),
  ('week-kondition-t3', 'week-kondition', 3, 'Eget pass', '10 väggpass insida', '25 pass, växla fot', '50 pass på 90 sek utan miss', null),
  ('week-kondition-t4', 'week-kondition', 4, 'VM-finta', 'Lär dig en VM-finta', 'Gör den i fart 5 ggr/fot', 'Kombinera två fintor förbi en kon i full fart', null),
  ('week-kondition-t5', 'week-kondition', 5, 'Dribbling', 'Slalom genom 5 koner', '8 koner tight, båda fötter', '8 koner på tid, under 12 sek', null),
  ('week-kondition-t6', 'week-kondition', 6, 'Planka', '30 sek', '60 sek', '2 min (eller 3×45 sek)', null),
  ('week-kondition-t7', 'week-kondition', 7, 'Lär ut', 'Visa en övning för en kompis', 'Lär ut en finta så kompisen klarar den', 'Håll ett eget 10-min pass för minst 2 spelare', null),
  ('week-kondition-t8', 'week-kondition', 8, 'Svagfot pass', '10 pass med svag fot', '25 pass mot vägg, svag fot', '40 pass svag fot på 2 min', null),
  ('week-kondition-t9', 'week-kondition', 9, 'Hopprep', '30 hopp', '100 hopp utan miss', '200 hopp eller 3 min non-stop', null),
  ('week-kondition-t10', 'week-kondition', 10, 'Skott', '3/10 i mål', '6/10 i mål', '8/10 i ett litet mål (hink/koner)', null),
  ('week-kondition-t11', 'week-kondition', 11, 'Explosivitet', '5 utfallshopp per ben', '10 sprintstarter 10 m', '8×20 m sprint med kort vila', null),
  ('week-kondition-t12', 'week-kondition', 12, 'FRI RUTA', null, null, null, null),
  ('week-kondition-t13', 'week-kondition', 13, 'Film & analys', 'Se ett proffsklipp och härma en rörelse', 'Filma dig själv och jämför', 'Analysera en match, skriv 3 lärdomar', null),
  ('week-kondition-t14', 'week-kondition', 14, 'Spela & lek', 'Spela fotboll 20 min', 'Spela 45 min med kompisar', 'Arrangera en liten turnering', null),
  ('week-kondition-t15', 'week-kondition', 15, 'Egen övning', 'Hitta på en egen övning', 'Gör din övning i 10 min', 'Lär ut din övning till laget', null),
  ('week-kondition-t16', 'week-kondition', 16, 'Straffar', '3/5 i mål', '5/5 i valfritt hörn', '8/10 placerade i anvisat hörn', null),
  ('week-kondition-t17', 'week-kondition', 17, 'Svaga foten', '20 touchar med svag fot', 'Dribbla en bana enbart svag fot', 'Gör mål med svag fot 5 ggr', null),
  ('week-kondition-t18', 'week-kondition', 18, 'Löpning', 'Spring 1 km / cykla 3 km', 'Spring 2 km, ta tiden', 'Spring 3 km eller slå din 2 km-tid med 30 sek', null),
  ('week-kondition-t19', 'week-kondition', 19, 'Barfota', '5 min bollkänsla barfota', '50 touchar barfota på gräs', 'Jonglera 20 barfota', null),
  ('week-kondition-t20', 'week-kondition', 20, 'Nya fintor', 'Lär dig 1 ny finta', 'Lär dig 2 nya fintor', 'Använd 3 nya fintor i spel', null),
  ('week-kondition-t21', 'week-kondition', 21, 'Allround-jong', '10 jonglering med fötterna', 'Fot–lår–fot 10 gånger', 'Fot–lår–huvud–cykel, 15 träffar', null),
  ('week-kondition-t22', 'week-kondition', 22, 'Inkast', '5 korrekta inkast', 'Kasta 10 m med rätt teknik', 'Kasta 15 m eller längre korrekt', null),
  ('week-kondition-t23', 'week-kondition', 23, 'Med lagkompis', 'Passa med en kompis 10 min', '30 pass i rad tillsammans', '2-mot-1-övning ihop i 10 min', null),
  ('week-kondition-t24', 'week-kondition', 24, 'Återhämtning', 'Stretcha 10 min', 'Stretcha + 8 tim sömn', 'Stretch, vätska och sömn 2 dagar i rad', null),
  ('week-teknik-t0', 'week-teknik', 0, '50 jong i rad', null, null, null, null),
  ('week-teknik-t1', 'week-teknik', 1, 'Insida-utsida x20', null, null, null, null),
  ('week-teknik-t2', 'week-teknik', 2, 'Stoppa hög boll x10', null, null, null, null),
  ('week-teknik-t3', 'week-teknik', 3, 'Åtta runt koner', null, null, null, null),
  ('week-teknik-t4', 'week-teknik', 4, 'Härma VM-vändning', null, null, null, null),
  ('week-teknik-t5', 'week-teknik', 5, 'Passningsvägg x30', null, null, null, null),
  ('week-teknik-t6', 'week-teknik', 6, 'Tå-touch x50', null, null, null, null),
  ('week-teknik-t7', 'week-teknik', 7, 'Lär ut en finta', null, null, null, null),
  ('week-teknik-t8', 'week-teknik', 8, 'Svagfotsskott x10', null, null, null, null),
  ('week-teknik-t9', 'week-teknik', 9, 'Sula fram-bak 1 min', null, null, null, null),
  ('week-teknik-t10', 'week-teknik', 10, 'Träffa ribban x3', null, null, null, null),
  ('week-teknik-t11', 'week-teknik', 11, 'Snabba fötter', null, null, null, null),
  ('week-teknik-t12', 'week-teknik', 12, 'FRI RUTA', null, null, null, null),
  ('week-teknik-t13', 'week-teknik', 13, 'Visa din bästa finta', null, null, null, null),
  ('week-teknik-t14', 'week-teknik', 14, 'Cruyff x10/fot', null, null, null, null),
  ('week-teknik-t15', 'week-teknik', 15, 'Egen trick-rörelse', null, null, null, null),
  ('week-teknik-t16', 'week-teknik', 16, 'Volley mot vägg x10', null, null, null, null),
  ('week-teknik-t17', 'week-teknik', 17, 'Dribbla 8 koner', null, null, null, null),
  ('week-teknik-t18', 'week-teknik', 18, 'Nick-jong 5 rad', null, null, null, null),
  ('week-teknik-t19', 'week-teknik', 19, 'Klackpass x5', null, null, null, null),
  ('week-teknik-t20', 'week-teknik', 20, 'Härma målgest', null, null, null, null),
  ('week-teknik-t21', 'week-teknik', 21, 'Knä/fot/bröst', null, null, null, null),
  ('week-teknik-t22', 'week-teknik', 22, 'Long ball 30 m', null, null, null, null),
  ('week-teknik-t23', 'week-teknik', 23, 'Trick med kompis', null, null, null, null),
  ('week-teknik-t24', 'week-teknik', 24, 'Stretcha ordentligt', null, null, null, null)
on conflict (id) do nothing;

insert into advent_calendars (id, club_id, year, title) values
  ('advent-2026', 'club-skultuna', 2026, 'Julkalendern')
on conflict (id) do update set
  club_id = excluded.club_id,
  year = excluded.year,
  title = excluded.title;

insert into advent_doors (id, calendar_id, day, title, emoji, intro, place, how_to, tip, art, level_easy_text, level_medium_text, level_hard_text) values
  ('advent-2026-d1', 'advent-2026', 1, 'Tomtens jonglering', '🎅', 'Tomten har övat jonglering hela året i verkstaden. Hinner du ikapp honom?', 'inne', '["Håll bollen i luften med fötterna. Lår och huvud får också vara med.","Räkna varje träff. Nuddar bollen golvet börjar du om från noll.","Du får försöka hur många gånger du vill. Ditt bästa försök räknas."]'::jsonb, 'Inomhus: använd en mjuk boll eller en ballong och flytta undan det som kan gå sönder.', 'Jonglering', '10 träffar i rad', '25 träffar i rad', '50 träffar i rad'),
  ('advent-2026-d2', 'advent-2026', 2, 'Strumptouchen', '🧦', 'Ta av skorna och kör i strumplästen. Snabba fötter, still boll.', 'inne', '["Ställ bollen framför dig. Nudda toppen av bollen lätt med fotsulan.","Växla fot varje gång: höger, vänster, höger … Det är fötterna som hoppar, bollen ligger still.","En tå-touch är en nudd med en fot. Höger plus vänster blir alltså 2."]'::jsonb, 'Be någon ta tiden, eller ställ en timer på en mobil.', 'Barfota', '50 tå-touchar', 'Gör tå-touchar i 1 minut och räkna hur många du hinner', 'Gör en minut till och slå ditt resultat'),
  ('advent-2026-d3', 'advent-2026', 3, 'Snöängelsplankan', '❄️', 'Ligg still som en snöängel, fast på armbågarna.', 'inne', '["Planka: ligg på mage och lyft kroppen så att du vilar på underarmarna och tårna.","Kroppen ska vara rak som en bräda från huvud till hälar. Inte rumpan upp och inte svank.","Sidoplanka: ligg på sidan, vila på en underarm och fotens utsida och lyft höften från golvet."]'::jsonb, null, 'Planka', 'Planka i 30 sekunder', 'Planka i 60 sekunder', 'Planka i 90 sekunder, sedan sidoplanka 30 sekunder på varje sida (kort vila emellan är okej)'),
  ('advent-2026-d4', 'advent-2026', 4, 'Ge bort en övning', '🎁', 'Den bästa julklappen är den man ger. Lär någon hemma något du kan.', 'hemma', '["Välj något du kan, till exempel jonglering, en fint eller en passningsövning.","Visa först, förklara sedan och låt den andra prova. Peppa!","Luckan är klar när den andra har provat själv."]'::jsonb, null, 'Lär ut', 'Visa och förklara en övning för någon hemma', 'Lär någon att jonglera 3 träffar i rad', 'Håll ett eget träningspass på 10 minuter för syskon eller kompisar'),
  ('advent-2026-d5', 'advent-2026', 5, 'Svagfotsstjärnan', '⭐', 'Den svaga foten vill också ha julklappar.', 'överallt', '["Svaga foten är den du inte brukar skjuta med.","Passa mot en vägg (fråga en vuxen först), en vält soffa eller en trappa ute, och ta emot returen.","Bara svaga foten, både när du passar och när du tar emot. Ett pass räknas när du fått kontroll på returen."]'::jsonb, null, 'Svagfot pass', '20 pass med svaga foten', '40 pass med svaga foten', 'Räkna dina pass på 1 minut. Slå det sedan i ett nytt försök'),
  ('advent-2026-d6', 'advent-2026', 6, 'Granslalom', '🎄', 'Ställ upp en skog av granar och dribbla dig igenom utan att fälla någon.', 'överallt', '["Granar kan vara flaskor, skor eller koner. Ställ dem på en rad med ungefär ett stort kliv emellan.","Dribbla in och ut mellan granarna till slutet, och samma väg tillbaka. Håll bollen nära foten.","Fäller du en gran ställer du upp den och fortsätter."]'::jsonb, null, 'Dribbling', '5 granar, fram och tillbaka', '8 granar fram och tillbaka, använd båda fötterna', 'Ta tid på 8 granar fram och tillbaka. Slå sedan din tid'),
  ('advent-2026-d7', 'advent-2026', 7, 'Nissens snabba fötter', '🦶', 'Nissarna springer tyst och snabbt. Nu är det din tur.', 'inne', '["Sula betyder att du drar bollen fram och tillbaka med fotsulan ovanpå bollen.","Håll bollen nära, ha lite böjda knän och stå på framfoten med stödjebenet.","På svår nivå byter du fot vid varje drag: höger sula, vänster sula, höger …"]'::jsonb, null, 'Svaga foten', 'Sula fram och tillbaka i 30 sekunder', 'Sula i 1 minut utan att tappa kontrollen över bollen', 'Sula i 1 minut och byt fot vid varje drag'),
  ('advent-2026-d8', 'advent-2026', 8, 'Renens hopprep', '🪢', 'Renarna måste ha starka ben för att orka dra släden.', 'överallt', '["Hoppa hopprep. Inget hopprep? Hoppa jämfota på stället i samma takt.","Landa mjukt på framfoten med lite böjda knän.","Ett hopp är ett varv med repet. Trasslar det får du fortsätta räkna där du var."]'::jsonb, null, 'Hopprep', '50 hopp', '150 hopp', '300 hopp, eller hoppa 3 minuter utan att stanna'),
  ('advent-2026-d9', 'advent-2026', 9, 'Pepparkaksfinten', '🍪', 'Lura försvararen så att den går sönder som en pepparkaka!', 'inne', '["Överstegsfinta: för foten runt bollens framsida utan att röra den, och dra iväg åt andra hållet med den andra foten.","Cruyff-vändning: låtsas passa, men dra bollen bakom stödjebenet med insidan av foten och vänd.","Börja långsamt. Öka farten när rörelsen sitter."]'::jsonb, null, 'VM-finta', 'Lär dig en ny fint och visa den för någon', 'Gör finten 5 gånger med varje fot, i fart', 'Gör två olika fintar direkt efter varandra förbi en "försvarare" (en stol), 5 gånger'),
  ('advent-2026-d10', 'advent-2026', 10, 'Vinterinkastet', '🧤', 'Inkast med vantar och vinterjacka är svårare än det låter.', 'ute', '["Håll bollen med båda händerna och för den bakom huvudet.","Kasta över huvudet med båda händerna samtidigt.","Båda fötterna ska vara i marken när du släpper bollen. Annars räknas det inte."]'::jsonb, 'Lägg en vante eller en sko där bollen landar. Den är ditt mål resten av luckan.', 'Inkast', 'Kasta så långt du kan med rätt teknik. Markera var bollen landar', 'Kasta lika långt två gånger till', 'Slå ditt längsta kast, med rätt teknik'),
  ('advent-2026-d11', 'advent-2026', 11, 'Klappjakten', '🎯', 'Varje träff är ett paket under granen.', 'överallt', '["Mål: en kartong, en hink eller två skor med en meter emellan.","Stå på samma ställe varje gång, så att du kan jämföra dina försök.","Ta 10 skott och räkna hur många som går in."]'::jsonb, null, 'Skott', 'Ta 10 skott från 5 meter och räkna träffarna', 'Ta 10 skott till. Träffa minst lika många igen', 'Slå ditt bästa antal träffar'),
  ('advent-2026-d12', 'advent-2026', 12, 'Tomtegröten', '🥣', 'Inga mål görs på tom mage. Den här luckan handlar om bränsle.', 'hemma', '["Bra mat, vatten och sömn gör att kroppen orkar och blir starkare av träningen.","Luckan pågår några dagar. Markera den som klar när du är klar, även om det blir efter den 12:e."]'::jsonb, null, 'Återhämtning', 'Ät frukost tre dagar i rad', 'Drick sex glas vatten och ät en frukt varje dag i tre dagar', 'Hjälp till att laga en hel middag'),
  ('advent-2026-d13', 'advent-2026', 13, 'Ljus i mörkret', '🕯️', 'Luciadagen! Sätt på reflexen och ge dig ut i vintermörkret.', 'ute', '["Reflexväst eller reflexer på armar och ben gör att bilister ser dig mycket tidigare.","Gå eller spring gärna med en vuxen och välj vägar med gatubelysning.","Mät sträckan med en karta eller en app."]'::jsonb, null, 'Löpning', 'Gå 20 minuter med reflex', 'Jogga 2 km med reflex', 'Spring 3 km med reflex'),
  ('advent-2026-d14', 'advent-2026', 14, 'Julfilmen', '🎬', 'Dags för film i soffan, fast med fotboll.', 'hemma', '["Hitta höjdpunkter från en match på tv eller nätet.","Välj en spelare och titta bara på den spelaren. Hur rör den sig när den inte har bollen?","Svår nivå: titta på en hel halvlek och skriv ner det du lär dig."]'::jsonb, null, 'Film & analys', 'Se ett matchklipp och härma en rörelse du såg', 'Filma dig själv när du gör en övning och jämför med proffsen', 'Se en hel halvlek och skriv ner 3 saker du lärde dig'),
  ('advent-2026-d15', 'advent-2026', 15, 'Snögubbens ben', '⛄', 'En snögubbe står stadigt. Det ska du också göra.', 'inne', '["Knäböj: fötterna axelbrett, sätt dig bakåt som på en stol tills låren är vågräta, och res dig.","Knäna pekar åt samma håll som tårna och hälarna är kvar i golvet.","Utfallssteg: kliv långt fram, sänk bakre knät mot golvet och tryck dig tillbaka.","3 × 15 betyder tre omgångar med 15 knäböj. Vila 30–60 sekunder mellan omgångarna."]'::jsonb, null, 'Explosivitet', '15 knäböj', '3 × 15 knäböj', '3 × 20 knäböj, sedan 10 utfallssteg per ben'),
  ('advent-2026-d16', 'advent-2026', 16, 'Klockan som nickar', '🔔', 'Bollen är en klocka och huvudet är kläppen.', 'inne', '["Inomhus: använd en ballong eller en mjuk boll.","Träffa med pannan, precis under hårfästet, inte med toppen av huvudet. Håll ögonen öppna.","Nickjonglering betyder att du håller bollen i luften med bara huvudet."]'::jsonb, null, 'Nick', '5 nickar mot en vägg eller med ballong', '10 nickar i rad fram och tillbaka med en vuxen eller kompis', '5 nickjongleringar i rad'),
  ('advent-2026-d17', 'advent-2026', 17, 'Hjälptomten', '🤶', 'En bra lagkompis hjälper till, både på planen och hemma.', 'hemma', '["Gör något för någon annan utan att någon behöver be dig om det.","Osäker på om det räknas? Fråga en vuxen hemma."]'::jsonb, null, null, 'Duka fram och av efter middagen', 'Hjälp till hemma med något hela dagen', 'Gör något snällt för en granne eller någon äldre'),
  ('advent-2026-d18', 'advent-2026', 18, 'Glitterjongleringen', '✨', 'Variation är kryddan i julmaten. Fot, lår och huvud.', 'inne', '["Fot–lår–fot betyder en träff med foten, en med låret och en med foten igen. Det är en gång.","På svår nivå räknas alla träffar, men fot, lår och huvud ska alla vara med någon gång.","Tappar du börjar du om från noll."]'::jsonb, null, 'Allround-jong', '10 träffar i rad med bara fötterna', 'Fot–lår–fot 10 gånger i rad', '15 träffar i rad där fot, lår och huvud alla är med'),
  ('advent-2026-d19', 'advent-2026', 19, 'Julhälsningen', '💌', 'Laget är ett lag även på jullovet. Peppa någon!', 'överallt', '["En julhälsning kan vara ett sms, ett röstmeddelande eller ett julkort.","Snöfotbollsmatch: minst fyra spelare. Det behöver inte bara vara folk från laget."]'::jsonb, null, 'Med lagkompis', 'Skicka en peppig julhälsning till en lagkompis', 'Träffa en lagkompis och passa i 15 minuter', 'Ordna en snöfotbollsmatch med minst 4 spelare'),
  ('advent-2026-d20', 'advent-2026', 20, 'Rudolfs sprint', '🦌', 'Rudolf leder släden och är snabbast av alla.', 'ute', '["Värm upp först: jogga lugnt i 3 minuter.","Sprintstart: stå still och spring så fort du kan i 10 meter (ungefär 13 stora kliv).","Gå lugnt tillbaka mellan varje sprint, det är din vila. 8 × 20 m betyder åtta sprinter på 20 meter."]'::jsonb, null, 'Explosivitet', '5 sprintstarter på 10 meter', '10 sprintstarter på 10 meter', '8 × 20 meter sprint med gångvila'),
  ('advent-2026-d21', 'advent-2026', 21, 'Årets kortaste dag', '🌅', 'Vintersolståndet. Solen är bara uppe i ungefär sex timmar, så passa på!', 'ute', '["Allt som får pulsen att gå upp räknas: fotboll, pulka, promenad, skidor eller skridskor.","Var ute medan det är ljust, ungefär mellan klockan 9 och 15."]'::jsonb, null, 'Löpning', '20 minuter rörelse ute i dagsljus', '45 minuter ute i dagsljus, gärna med boll', '60 minuter ute, och ta en bild av solnedgången'),
  ('advent-2026-d22', 'advent-2026', 22, 'Snöfotbollen', '🏔️', 'Fotboll i snö är ren glädje. Klä dig varmt och kör!', 'ute', '["Mössa, vantar och gärna långkalsonger.","Ingen snö? Spela på gräs eller grus, det räknas också.","Julig regel, till exempel: mål på volley räknas dubbelt, eller en spelare med tomteluva får använda händerna."]'::jsonb, null, 'Spela & lek', 'Spela fotboll ute i 15 minuter', 'Spela 30 minuter med kompisar eller familj', 'Spela 30 minuter med en egen julig regel som du hittat på'),
  ('advent-2026-d23', 'advent-2026', 23, 'Uppfinn en julövning', '🧠', 'Lillejulafton. Nu är det du som är tränare.', 'överallt', '["Tänk på något du vill bli bättre på och gör en lek eller övning av det.","Ge övningen ett julnamn och bestäm reglerna: hur man gör och hur man räknar poäng."]'::jsonb, null, 'Egen övning', 'Hitta på en egen julövning', 'Gör din övning i 10 minuter', 'Skriv ner övningen så att du kan lära ut den till laget efter jul'),
  ('advent-2026-d24', 'advent-2026', 24, 'Julaftonsfinalen', '🌟', 'God jul! Sista luckan blandar det du övat på i december.', 'överallt', '["Tre delar som du gör efter varandra, en i taget. Du får vila mellan delarna, men gör alla tre samma dag.","Jongleringen ska vara i rad. Tappar du börjar du om på jongleringen, inte på hela finalen.","Fintarna gör du förbi en stol eller en sko. Plankan håller du hela tiden utan att släppa."]'::jsonb, null, 'Nya fintor', '10 jongleringar i rad, sedan 20 tå-touchar, sedan 30 sekunder planka', '25 jongleringar i rad, sedan en fint med varje fot, sedan 60 sekunder planka', '50 jongleringar i rad, sedan två olika fintar direkt efter varandra, sedan 90 sekunder planka')
on conflict (id) do update set
  title = excluded.title,
  emoji = excluded.emoji,
  intro = excluded.intro,
  place = excluded.place,
  how_to = excluded.how_to,
  tip = excluded.tip,
  art = excluded.art,
  level_easy_text = excluded.level_easy_text,
  level_medium_text = excluded.level_medium_text,
  level_hard_text = excluded.level_hard_text;

-- Samma person i flera lag: samma resultat på alla id:n (nivåerna L < M < S sorteras rätt som text).

insert into advent_entries (id, calendar_id, day, player_id, level, completed_at)
select gen_random_uuid()::text, e.calendar_id, e.day, t.pid, max(e.level), min(e.completed_at)
from advent_entries e cross join (values ('p-f1113-joacim-s'), ('p-f1718-joacim-s'), ('p-hockey-joacim-s')) as t(pid)
where e.player_id in ('p-f1113-joacim-s', 'p-f1718-joacim-s', 'p-hockey-joacim-s')
group by e.calendar_id, e.day, t.pid
on conflict (calendar_id, player_id, day) do update set
  level = greatest(advent_entries.level, excluded.level),
  completed_at = least(advent_entries.completed_at, excluded.completed_at);

insert into entries (id, week_id, cell_index, player_id, level, completed_at)
select gen_random_uuid()::text, e.week_id, e.cell_index, t.pid, max(e.level), min(e.completed_at)
from entries e cross join (values ('p-f1113-joacim-s'), ('p-f1718-joacim-s'), ('p-hockey-joacim-s')) as t(pid)
where e.player_id in ('p-f1113-joacim-s', 'p-f1718-joacim-s', 'p-hockey-joacim-s')
group by e.week_id, e.cell_index, t.pid
on conflict (week_id, player_id, cell_index) do update set
  level = greatest(entries.level, excluded.level),
  completed_at = least(entries.completed_at, excluded.completed_at);

insert into advent_entries (id, calendar_id, day, player_id, level, completed_at)
select gen_random_uuid()::text, e.calendar_id, e.day, t.pid, max(e.level), min(e.completed_at)
from advent_entries e cross join (values ('p-f1718-daniel-w'), ('p-p1415-daniel-w'), ('p-styrelsen-daniel-w')) as t(pid)
where e.player_id in ('p-f1718-daniel-w', 'p-p1415-daniel-w', 'p-styrelsen-daniel-w')
group by e.calendar_id, e.day, t.pid
on conflict (calendar_id, player_id, day) do update set
  level = greatest(advent_entries.level, excluded.level),
  completed_at = least(advent_entries.completed_at, excluded.completed_at);

insert into entries (id, week_id, cell_index, player_id, level, completed_at)
select gen_random_uuid()::text, e.week_id, e.cell_index, t.pid, max(e.level), min(e.completed_at)
from entries e cross join (values ('p-f1718-daniel-w'), ('p-p1415-daniel-w'), ('p-styrelsen-daniel-w')) as t(pid)
where e.player_id in ('p-f1718-daniel-w', 'p-p1415-daniel-w', 'p-styrelsen-daniel-w')
group by e.week_id, e.cell_index, t.pid
on conflict (week_id, player_id, cell_index) do update set
  level = greatest(entries.level, excluded.level),
  completed_at = least(entries.completed_at, excluded.completed_at);

insert into advent_entries (id, calendar_id, day, player_id, level, completed_at)
select gen_random_uuid()::text, e.calendar_id, e.day, t.pid, max(e.level), min(e.completed_at)
from advent_entries e cross join (values ('p-p1213-emil-n'), ('p-styrelsen-emil-n')) as t(pid)
where e.player_id in ('p-p1213-emil-n', 'p-styrelsen-emil-n')
group by e.calendar_id, e.day, t.pid
on conflict (calendar_id, player_id, day) do update set
  level = greatest(advent_entries.level, excluded.level),
  completed_at = least(advent_entries.completed_at, excluded.completed_at);

insert into entries (id, week_id, cell_index, player_id, level, completed_at)
select gen_random_uuid()::text, e.week_id, e.cell_index, t.pid, max(e.level), min(e.completed_at)
from entries e cross join (values ('p-p1213-emil-n'), ('p-styrelsen-emil-n')) as t(pid)
where e.player_id in ('p-p1213-emil-n', 'p-styrelsen-emil-n')
group by e.week_id, e.cell_index, t.pid
on conflict (week_id, player_id, cell_index) do update set
  level = greatest(entries.level, excluded.level),
  completed_at = least(entries.completed_at, excluded.completed_at);

commit;
