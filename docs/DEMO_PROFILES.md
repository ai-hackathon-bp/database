# Megosztható Coca-Cola–Pepsi demóprofilok

A repó tartalmazza Anna és Bence szintetikus nyugtaelőzményeit és az inicializáló programot. Minden gépen saját példány készül; a későbbi vásárlások nem szinkronizálódnak a gépek között. Jelszó, API-kulcs, munkamenet vagy adatbázismentés nincs a csomagban.

## Használat

Előfeltétel: futó Shopping Twin alkalmazás, feltöltött élő termékkatalógus, működő OpenRouter vagy Ollama, és Node.js 22 vagy újabb. Az alkalmazás indítása a [README](../README.md) szerint történik. Az API-kulcsot továbbra is csak a backend helyi, nem verziózott konfigurációjában kell megadni.

A database repó friss main ágában, Windows / Linux / macOS alatt ugyanaz a parancs:

```sh
node scripts/demo-profiles.mjs
```

Nincs hozzá új npm-csomag vagy böngészőtelepítési igény. Alapértelmezett cím: http://localhost:5173. Másik telepítéshez:

```sh
node scripts/demo-profiles.mjs --url https://your-demo.example.com
```

A program a végén kiírja a helyi **ACCESS.txt** elérési útját. Ebben vannak a generált belépési adatok és a kész termékajánlás/profil/nyugta linkjei. Anna és Bence megnyitásához két külön böngészőprofilt használjatok; az egyszerű böngészőlapok megosztják a bejelentkezést. A jelszófájlt ne vetítsétek ki.

## Mit hoz létre?

| Profil | Megtanult termék | Előzmény | Élő bemutatóra előkészítve |
|---|---|---|---|
| DEMO Anna — synthetic history | Coca-Cola, 0,33 l | 3 megerősített szintetikus nyugta | `cola` termékajánlás és 1 jóváhagyásra váró nyugta |
| DEMO Bence — synthetic history | Pepsi Cola Zero, 1,5 l | 3 megerősített szintetikus nyugta | `cola` termékajánlás és 1 jóváhagyásra váró nyugta |

A nyugtaképek jól láthatóan **SYNTHETIC DEMO RECEIPT / Not a real purchase** jelölésűek. A dátumok és összegek rögzített példák, nem mai bolti ajánlatok. A program valódi képfeldolgozást hív, majd a nyugtákat az ismert szintetikus forgatókönyv szerint ellenőrzi és megerősíti. Ez inicializálás, nem önálló OCR-pontossági mérés.

A preferenciákat a tényleges nyugtafeldolgozás és a háttérben futó tanulás hozza létre. A program nem rögzít kézi kedvencet és nem írja át az AI ajánlását. Sikeresnek csak akkor jelenti a beállítást, ha a két valódi `cola` ajánlás a várt termék és személyre szabott eredmény, valamint legalább három nyugtabizonyíték látható a kedvenc mögött.

A termékazonosítókat minden célgépen a helyi katalógusból keresi ki: márka, változat, kiszerelés, normalizált terméknév vagy ismert vonalkód alapján. Másik gép számozását nem másolja át. Ha a szükséges termék hiányzik vagy nincs jogosult aktuális ajánlata, a program érthető hibával leáll; nem választ helyette másik márkát vagy ismeretlen változatot. Frissítsétek az élő katalógust, majd indítsátok újra.

## Újrafuttatás és helyreállítás

- Ugyanazzal a címmel és példánynévvel ismét futtatva megtartja a már létrehozott fiókokat, nyugtákat és listákat. Nem nullázza a felhasználó által időközben megerősített nyugtát.
- A részállapot mentése a figyelmen kívül hagyott `.tools/demo-profiles/<példány>-<címhash>/state.json` fájlba történik. Ezt helyben őrizzétek meg. Az ACCESS.txt és state.json titkos belépési adatot tartalmaz; ne töltsétek Gitbe vagy chatbe.
- A feltöltött kép hash-alapú szerveroldali duplikációvédelme segíti a nyugtalépés biztonságos ismétlését elveszett válasz esetén. A program saját zárolása megakadályozza két azonos inicializálás párhuzamos futását.
- A tanulásra alapból legfeljebb 300 másodpercet vár. Lassabb lokális modellhez: `--wait-seconds 900`. A várakozás lejárta nem törli a megerősített nyugtákat.
- Modellhiba esetén javítsátok a szolgáltatást, és ellenőrizzétek a tanulás állapotát. A program nem vált át észrevétlenül mock módra. A megerősítés és a tanulás befejezése külön lépés.
- Ha a helyi állapotfájl elveszett, az ACCESS.txt belépési adataival a fiókok továbbra is elérhetőek. Állapotfájl nélkül új futtatás új demópéldányt hoz létre. Ne töröljétek az állapotot egyszerű frissítéshez.
- Tudatosan új, független példányhoz: `node scripts/demo-profiles.mjs --instance rehearsal-2`. Ez nem törli az előző fiókokat. Másik URL külön állapotot kap; a localhost és 127.0.0.1 is külön célcímnek számít.
- A program nem nyúl az eredeti pitch-09 színpadi fiókokhoz, más felhasználóhoz, adatbázissémához, forrásárakhoz vagy a Docker-indításhoz.

Ritka korlát: a listalétrehozó API nem támogat idempotenciakulcsot. Ha a létrehozás sikerült, de a válasz a klienshez már nem jutott el, ismétléskor maradhat egy plusz lista. Normál ismétlésnél a mentett listaazonosító újrahasználódik. Nyugtákon ez a rés a képhash-alapú védelem miatt nem növeli a vásárlási bizonyítékot.

## Demózás

A [háromperces forgatókönyv](DEMO_SCRIPT.md) továbbra is érvényes, de más gépen a **saját ACCESS.txt linkjeit** használjátok a Windowsra feljegyzett számozások helyett. A profilképernyőn válasszátok az **Account data** nézetet. A térképes tartalék eredményt a helyi gépen külön készítsétek elő a `cola, tej, kenyér` listával; ez a profiltelepítő nem generál bolti összehasonlítást.

Nyugtánként három megerősített példa már előzmény, a negyedik a színpadi jóváhagyásra marad. Mondjátok el, hogy a nyugták szintetikusak, a feldolgozás és a személyre szabás valódi. A különböző méretű Coca-Cola/Pepsi termékeket ne hasonlítsátok össze közvetlen megtakarításként. Árbecslésből továbbra sem lesz igazolt megtakarítás.

## Ellenőrzés

```sh
node --test scripts/demo-profiles.test.mjs
```

2026-12-06: Windows Node 24 és Linux Node 22 konténer alatt az 5 célzott teszt sikeres. Valódi OpenRouterrel két új profil létrehozása, 6 megerősített és 2 függő nyugta, valamint Coca-Cola/Pepsi személyre szabott eredmény sikeres. Ismételt futtatásnál a nyugta- és listaazonosítók, valamint a három-három bizonyíték változatlan. A teljes élő folyamatot Windowson ellenőriztük; Linuxon a hordozhatósági teszteket futtattuk. A változó forrásadatok és modellválaszok miatt későbbi bemutató előtt ismét ellenőrizzétek a tényleges eredményt.
