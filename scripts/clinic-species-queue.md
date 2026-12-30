# Clinic species queue

The weekly Clinic species scout (routine "Weekly Clinic species scout
(Gemini portraits)") works through this list top to bottom. Every run adds
**seven** animals: the first five unticked **normal** entries and the first
two unticked **rare** entries. It ticks each one off (`[x]`) in the same commit
that adds it.

Edit freely: reorder, swap or add animals and the scout follows whatever is
here. Rules for entries:

- **normal**: native to Greece, a realistic patient at a Greek rescue centre
  (ANIMA, EKPAZ, Aegean Wildlife Hospital, MOm, ARCHELON).
- **rare**: genuinely rare or threatened (IUCN Near Threatened or worse, or
  the Greek Red Data Book), from Greece or anywhere in the world. Gets
  `"rare": true` in `clinicCases.json`.
- Not already in `src/content/clinicCases.json` (compare by `speciesEn`).

Markers the scout uses:

- `[x]` added
- `[!]` skipped after 3 failed portrait attempts; the reason follows. Change
  it back to `[ ]` to have it retried.

When fewer than 14 unticked entries remain, the scout tops up the last
week and appends new ones itself (five normal, two rare per week, same
rules) so the list never runs dry.

## Week of 2026-09-30

- [x] normal | bird | Barn Owl | juvenile
- [x] normal | mammal | Red Squirrel | juvenile
- [x] rare | mammal | Red Panda | juvenile

## Week of 2026-10-07

- [x] normal | reptile | Mediterranean Chameleon | juvenile
- [x] normal | marine | Striped Dolphin | juvenile (calf)
- [x] rare | mammal | Brown Bear | juvenile (cub)

## Week of 2026-10-21

- [x] normal | bird | Eurasian Hoopoe | fledgling
- [x] normal | mammal | European Badger | juvenile
- [x] normal | reptile | Kotschy's Gecko | juvenile
- [x] normal | marine | Common Bottlenose Dolphin | juvenile (calf)
- [x] normal | bird | Eurasian Scops Owl | fledgling
- [x] rare | mammal | Sunda Pangolin | juvenile
- [x] rare | marine | Green Sea Turtle | nestling (hatchling)

## Week of 2026-10-28

- [x] normal | mammal | Golden Jackal | juvenile
- [x] normal | reptile | Aesculapian Snake | juvenile
- [x] normal | mammal | Roe Deer | nestling (fawn)
- [x] normal | bird | European Bee-eater | fledgling
- [x] normal | reptile | Marginated Tortoise | juvenile
- [x] rare | mammal | Bornean Orangutan | nestling (infant)
- [x] rare | bird | Dalmatian Pelican | juvenile

## Week of 2026-11-04

- [x] normal | bird | Common Swift | fledgling
- [x] normal | bird | White Stork | juvenile
- [x] normal | reptile | Balkan Whip Snake | juvenile
- [x] normal | marine | Risso's Dolphin | juvenile (calf)
- [x] normal | reptile | Greek Tortoise | juvenile
- [x] rare | mammal | Koala | nestling (joey)
- [x] rare | bird | Bearded Vulture | juvenile

## Week of 2026-11-11

- [x] normal | reptile | Caspian Turtle | juvenile
- [x] normal | marine | Short-beaked Common Dolphin | juvenile (calf)
- [x] normal | mammal | Pine Marten | juvenile
- [x] normal | bird | Little Egret | juvenile
- [x] normal | reptile | Four-lined Snake | juvenile
- [x] rare | bird | Egyptian Vulture | juvenile
- [x] rare | mammal | Amur Leopard | juvenile (cub)

## Week of 2026-11-18

- [x] normal | bird | European Robin | juvenile
- [!] normal | mammal | Garden Dormouse | juvenile — no reliable Greek name found; not confirmed native to Greece
- [!] normal | mammal | Egyptian Mongoose | juvenile — not found in Greece (Iberia-only in Europe); no Greek common name found
- [!] normal | mammal | Greater White-toothed Shrew | juvenile — Greek mainland presence unconfirmed/disputed; no species-specific Greek name found
- [x] normal | mammal | Edible Dormouse | juvenile
- [!] normal | reptile | Balkan Terrapin | juvenile — shares Greek name/identity with the existing Caspian Turtle case (Mauremys caspica/rivulata taxonomic overlap)
- [!] normal | reptile | Grass Snake | juvenile — Greek Wikipedia name "Νερόφιδο" duplicates the existing Dice Snake case's display name
- [x] rare | marine | Fin Whale | juvenile (calf)
- [x] rare | mammal | Iberian Lynx | juvenile (cub)

## Week of 2026-11-25

- [x] normal | bird | Woodchat Shrike | juvenile
- [x] normal | mammal | Wild Boar | juvenile
- [x] normal | reptile | Leopard Snake | juvenile
- [x] normal | reptile | Moorish Gecko | juvenile
- [x] normal | reptile | Balkan Wall Lizard | juvenile
- [x] rare | marine | Sperm Whale | juvenile (calf)
- [x] rare | mammal | Snow Leopard | juvenile (cub)

## Week of 2026-12-02

- [x] normal | reptile | European Legless Lizard | juvenile
- [x] normal | reptile | Dahl's Whip Snake | juvenile
- [!] normal | marine | Long-finned Pilot Whale | juvenile (calf) — occurrence in Greek seas is unconfirmed/considered an erroneous historical record (Pelagos/HCMR review), not a realistic Greek rescue-centre patient
- [!] normal | bird | Common Nightingale | fledgling — portrait kept leaving an un-keyed white gap near the legs after 3 attempts
- [!] normal | mammal | Eurasian Harvest Mouse | juvenile — no reliable Greek common name found (no Greek Wikipedia article; only a very marginal, Cloudflare-blocked regional source) and no real hand-rearing protocol available for this species; also too marginal a Greek rescue-centre patient (only a handful of historical records in NE Greece)
- [x] rare | reptile | Milos Viper | juvenile
- [x] rare | mammal | Giant Panda | juvenile (cub)

## Week of 2026-12-09

- [!] normal | reptile | Balkan Agama | juvenile — not a recognized species; no lizard is standardly called "Balkan Agama" in English or Greek sources (closest real species, Stellagama stellio, is called the starred agama/hardun)
- [!] normal | reptile | Erhard's Wall Lizard | juvenile — no reliable, distinct Greek common name found; iNaturalist only gives the generic, ambiguous "Σιλιβούτι" shared with other Podarcis species, and no Greek Wikipedia article or field-guide-specific name was found
- [!] normal | marine | Common Minke Whale | juvenile (calf) — not a realistic Greek rescue-centre patient; no resident Mediterranean population, with only one or two historical stranding records in Greece ever (same issue as the Long-finned Pilot Whale entry above)
- [x] normal | bird | European Goldfinch | fledgling
- [x] normal | mammal | European Wildcat | juvenile
- [x] rare | mammal | Eurasian Otter | juvenile
- [!] rare | bird | African Penguin | juvenile — no reliable Greek name found (no Greek Wikipedia article, no Greek zoo/ornithological source found for this non-native species)

## Week of 2026-12-16

- [x] normal | reptile | Snake-eyed Skink | juvenile
- [!] normal | bird | Eurasian Jay | fledgling — the correct Greek Wikipedia name for this species, "Κίσσα", duplicates the display name already used by the existing Eurasian Magpie case (the magpie's real Greek name is "Καρακάξα"; the existing case appears to have the jay's name)
- [x] normal | bird | European Serin | fledgling
- [x] normal | mammal | Least Weasel | juvenile
- [x] normal | mammal | European Mole | juvenile
- [x] rare | bird | Red-breasted Goose | juvenile
- [x] rare | marine | Hawksbill Sea Turtle | nestling (hatchling)

## Week of 2026-12-23

- [x] normal | reptile | Ocellated Skink | juvenile
- [x] normal | reptile | Eurasian Blind Snake | juvenile
- [x] normal | marine | Cuvier's Beaked Whale | juvenile (calf)
- [x] normal | bird | Common Chaffinch | fledgling
- [x] normal | mammal | Red Deer | nestling (fawn)
- [x] rare | bird | Cinereous Vulture | juvenile
- [ ] rare | mammal | Mountain Gorilla | nestling (infant)

## Week of 2026-12-30

- [x] normal | reptile | Peloponnese Slow Worm | juvenile
- [x] normal | reptile | Starred Agama | juvenile
- [x] normal | reptile | European Cat Snake | juvenile
- [x] normal | bird | Cirl Bunting | fledgling
- [x] normal | mammal | Lesser White-toothed Shrew | juvenile
- [ ] rare | marine | Pygmy Sperm Whale | juvenile (calf)
- [ ] rare | reptile | Komodo Dragon | juvenile

## Week of 2027-01-06

- [!] normal | reptile | Ottoman Viper | juvenile — portrait kept leaving an enclosed white gap between coils after 3 attempts
- [x] normal | reptile | Eastern Montpellier Snake | juvenile
- [x] normal | mammal | Northern White-breasted Hedgehog | juvenile
- [!] normal | mammal | Eurasian Water Shrew | juvenile — no reliable Greek common name found (absent from Greek Wikipedia and from Greek-language searches; only the unrelated Neomys anomalus name turned up)
- [x] normal | bird | Eurasian Treecreeper | fledgling
- [ ] rare | marine | Leatherback Sea Turtle | nestling (hatchling)
- [ ] rare | mammal | Grevy's Zebra | juvenile (foal)

## Week of 2027-01-13

- [x] normal | reptile | Greek Meadow Viper | juvenile
- [ ] normal | reptile | Anatolian Worm Lizard | juvenile
- [ ] normal | mammal | Forest Dormouse | juvenile
- [ ] normal | mammal | Lesser Horseshoe Bat | juvenile
- [ ] normal | bird | Calandra Lark | fledgling
- [ ] rare | mammal | European Souslik | juvenile
- [ ] rare | marine | Vaquita | juvenile (calf)

## Week of 2027-01-20

- [ ] normal | reptile | Balkan Adder | juvenile
- [ ] normal | mammal | European Free-tailed Bat | juvenile
- [ ] normal | mammal | Savi's Pipistrelle | juvenile
- [ ] normal | bird | Sardinian Warbler | fledgling
- [ ] normal | bird | Black Redstart | fledgling
- [ ] rare | bird | Saker Falcon | juvenile
- [ ] rare | mammal | Sumatran Tiger | juvenile (cub)
