# Świąteczne losowanie prezentów

[Otwórz losowanie](https://miqshh.github.io/swiateczne-losowanie-2026/)

Uczestnicy: Jagoda, Sandra, Wiktoria, Piotr, Mikołaj. Wybierz swoje imię i kliknij „Odkryj osobę”. Każdy dostaje inną osobę, nikt nie trafia na siebie. Wynik zachowuje się na tym telefonie.

## Jak działa

Frontend jest publikowany przez GitHub Pages z gałęzi `main`, katalog `/`. Backend działa pod adresem `https://losowanie-prezentow-miqsh-2026.ryd6g5pp9s.chatgpt.site` i zapisuje dane w D1. Kod Workera i migracje są w `backend/`. API tworzy jedno losowe przypisanie pięciu osób, a unikalne klucze w bazie blokują ponowne zajęcie imienia. Token zapisany na urządzeniu umożliwia odzyskanie wyniku po przerwanym połączeniu.

## Ograniczenia

Wybór imienia nie potwierdza tożsamości: osoba znająca link może wylosować za kogoś innego. Nie udostępniaj bazy, ponieważ pole `mapping` zawiera całą listę wyników. Nie wykonuj testowych losowań w produkcji; obecnie baza jest pusta.
