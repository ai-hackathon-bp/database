# Database
Másold a .env.example fájlt .env néven, állíts be saját jelszavakat.
```powershell
docker compose up -d --wait
docker compose --profile tools run --rm migrate
docker compose ps
docker compose down
```
down megőrzi a kötetet; down -v adatot töröl, kizárólag tudatos resetnél használható.
.env módosítása meglévő kötetben nem cseréli le a jelszavakat.
Migráció után induljon a backend, jelszava a DB_PASSWORD környezeti változó.
Új SQL: migrations/V<UTC timestamp>__<description>.sql. Alkalmazott fájlt ne szerkessz.
Első migráció csak baseline, nincs üzleti séma.
Éles környezethez külön migrációs felhasználó, korlátozott appjogok, mentés/visszaállítási próba szükséges.
