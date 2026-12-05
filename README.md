# Świąteczne losowanie prezentów

Uczestnicy: Jagoda, Sandra, Wiktoria, Piotr, Mikołaj. Frontend działa na GitHub Pages; backend Cloudflare Worker + D1 przechowuje jedno przypisanie i informacje o wykorzystanych imionach.

## Uruchomienie

1. Wdróż `backend/worker/index.js` jako Worker, utwórz bazę D1 pod bindingiem `DB` i uruchom `backend/drizzle/0000_draw.sql`.
2. Wstaw publiczny URL Workera do `config.js` jako `window.DRAW_API_URL` (bez ukośnika na końcu).
3. Opublikuj katalog główny na GitHub Pages.

Nie należy wykonywać prawdziwych losowań podczas testowania produkcyjnej bazy. Wybór imienia nie potwierdza tożsamości; osoba znająca link może zająć cudze imię. Wynik jest zapisywany także w `localStorage` przeglądarki, więc można go zobaczyć ponownie na tym samym telefonie. Jeżeli ktoś wyczyści dane przeglądarki przed zapisaniem wyniku, serwer nie wyda go ponownie. Nie publikuj zawartości bazy: pole `mapping` zawiera całą listę przypisań.
