# Vule Still — registar odluka

**Korisničke anotacije — 3.12.2026:** Uklonjen je automatski razmak za putovanje između lokacija iz interfejsa i pravila zakazivanja. Vlasnik određuje prelaz početkom i krajem smena u uobičajenoj nedelji ili konkretnom rasporedu. Stvarno preklapanje smena i rezervacija ostaje zabranjeno za zajedničkog frizera. Ovo ima prednost nad starijim pravilom od 60 minuta. Na testnom projektu postojeće vrednosti su postavljene na nulu, bez izmene smena ili rezervacija. Administracija prikazuje broj potvrđenih za izabrani dan/period i lokaciju; verzije rasporeda ostaju interne. U šablonu se redovno prikazuje jedno dugme za čuvanje, a učitavanje sačuvanog stanja samo pri konfliktu ili nepoznatom ishodu čuvanja. Domen `www.vulestill.com` je kupljen; povezivanje hostinga/DNS-a sledi nakon pregleda ovih izmena.

**UI korak 8 — 26.11.2026:** Lista za vlasničku istoriju odvojena je od liste otvorene za novi ručni unos. Zrenjanin ostaje u istoriji, dok `is_active && booking_enabled` ograničava nove termine na Neuzinu. Na telefonu je osnovni prikaz izabrani dan sa smenama i tačnim pauzama obe lokacije; desktop zadržava obe nedeljne mreže. „Primeni u šablonu“ i „Primeni u nacrtu“ menjaju lokalni obrazac; „Sačuvaj nacrt“ čuva, a „Objavi nedelju“ zasebno objavljuje. Sačuvan neobjavljen nacrt jasno se razlikuje od aktivne objave; objavljeni prikaz ne nudi upis. Promena šablona ne prepisuje postojeće nedelje. Vlasnička kartica i pomeranje prikazuju sve sačuvane stavke i zbir; promena datuma/vremena pomera ceo nepromenljiv dolazak. Nema izmene RPC/RLS pravila, rokova ili konfliktne objave. Stvarni testovi koriste postojeći raspored i otkazuju samo sopstvene sintetičke dolaske; priprema, čuvanje i objava rasporeda proveravaju se izolovanim SQL testovima i presretnutim browser odgovorima. Ako zatreba nova stvarna nedelja, priprema čeka korisnika. Bez commit-a/push-a do odobrenja. [Rezultati i granice dokaza](../supabase/tests/RESULTS.md).

**UI korak 7 — 26.11.2026:** Zadržava se postojeća gostujuća sesija bez lozinke/koda; kontakt nije način pretrage ili ponovnog preuzimanja ranijeg identiteta. Prijava i profil vraćaju na izvorni rezervacioni kontekst ili „Moje termine“, uz postojeću allowlist i vlasničku proveru. Pre prve rezervacije nedostajuće ime/prezime imaju jasnu oznaku i fokus; za nastavak se koristi „Sačuvaj i nastavi“. Dovoljan je telefon ili mejl, uključujući `PROFILE_REQUIRED` poruku. Naredni dolazak i nepročitane promene imaju prednost nad istorijom i pročitanim obaveštenjima, koji se otvaraju na zahtev i ne brišu se. Datum/interval/status/osoba i sve stavke vidljivi su na kartici bez otvaranja detalja. Rok otkazivanja ostaje najmanje 30 minuta prema serveru. Korisnik je posle traženog zaustavljanja sam objavio testni raspored; provere koriste objavljene intervale, ne pripremaju niti menjaju nedelje/šablon. Otkazuju samo sopstvene sintetičke dolaske. Korak 7 ostaje lokalno za pregled, **bez commit-a i push-a do odobrenja**. Korak 8, promena Auth modela, sigurnosna nadogradnja i produkcija ostaju van obima. [Rezultati](../supabase/tests/RESULTS.md).

**UI korak 6 i Git odobrenje — 26.11.2026:** Očekivani pad čitanja prikazuje se lokalno, uz sačuvane navigacione mete i izbor. Katalog usluga/lokacija ima nezavisan ponovni pokušaj; neuspešna dostupnost nije poruka da su termini zauzeti. Akcije vode na drugi datum, izmenu usluga samo za nov dolazak ili ponovnu proveru veze. Pending zahtev ima prednost i nad neuspešnim učitavanjem kataloga/profila: isti payload i ključ, bez nove provere dostupnosti pre ponavljanja i uz „Moje termine“. Potvrđeni sastav ostaje nepromenljiv. Za oporavak serverskih grešaka koristi se `retry()` instaliranog Next.js-a, a ne reset bez čitanja podataka. Naknadna korisnička instrukcija „Odmah kad zavrsis uradi i push“ odobrava zajednički commit i normalni push koraka 5–6; ranije zabrane pusha tih lokalnih izmena su istorijske. [Rezultati](../supabase/tests/RESULTS.md).

**UI korak 5 — 26.11.2026:** Početna daje prednost izboru usluge i dostupnoj Neuzini. Zrenjanin ostaje kratka najava bez rezervacije; akciju lokacije određuje `booking_enabled`. Mobilne primarne radnje su „Moji termini“ i „Rezerviši“; sekundarni linkovi i postojeći nalog su u nemodalnom meniju, a desktop linkovi ostaju vidljivi. „Usluge“ cilja samu listu, bez uvodnog bloka pre prve stavke; tastatura nastavlja na prvu uslugu. Zadržani su logo, glavna fotografija, Manrope i slogan. Korak 5 čeka korisnički pregled pre commit-a/push-a. Koraci 6–8 i sigurnosna nadogradnja zavisnosti nisu deo izmene. [Dokazi](../supabase/tests/RESULTS.md).

**UI korak 3 — 25.11.2026:** Opšti ulaz bira jednu ili više različitih usluga, svaku najviše jednom. Trajanja se sabiraju za jednu osobu i jedan dolazak; „Šišanje i brada“ ostaje zasebna opcija bez automatskog spajanja naziva. Jedina lokacija je u sažetku; druga dostupna lokacija vraća izbor. Link konkretne usluge vodi odmah na vreme. Izmena usluga čuva datum/lokaciju i ponovo proverava početak. Javni nacrt opstaje u istoj sesiji kroz prijavu/profil/osvežavanje; povučene stavke zahtevaju pregled preostalih. Nepoznat ishod ima prednost nad katalogom: prvo originalni payload sa istim ključem. Vlasnički ručni unos ima iste kućice i zbir; potvrđeni sastav se menja otkazivanjem i novim dolaskom. Implementacija čeka korisničko odobrenje pre commit-a i push-a. [Rezultati provera](../supabase/tests/RESULTS.md).

**Ažuriranje 14.11.2026:** [nove potvrđene odluke](IZMENE-2026-11-14.md) menjaju prijavu gostiju na telefon ili mejl bez potvrda, trajanja četiri usluge i dostupnost novih rezervacija samo za Neuzinu. Imaju prednost nad ranijim odgovorima ispod.

Datum: 31.10.2026. Status: potvrđeni odgovori i posebno označeni projektni predlozi.

## Najnovije odluke o prvoj verziji — 3.11.2026.

Ove odluke imaju prednost nad starijim tabelama ispod. Redosled rada i stvarni rezultati nalaze se u [planu faza](../PHASE_PLAN.md).

| Oznaka | Potvrđena odluka / granica obima |
| --- | --- |
| MVP01 | Cilj je upotrebljiv testni sajt u 2–3 radna dana od nastavka, zavisno od pristupa servisima i kritičnih provera; nije garantovan datum. |
| MVP02 | Faza 11 se za sada izbacuje: blokiranje/odblokiranje, ekrani upravljanja uslugama, vanredna kasna otkazivanja, grupne promene pogođenih rezervacija i audit pregled odlažu se. Stariji opisi ostaju budući obim. |
| MVP03 | Faze 8 i 9 rade se zajedno: zakazivanje, Moji termini, redovno otkazivanje i jednostavna trajna obaveštenja. Pre njih mora proći faza 7 sa stvarnim istovremenim zahtevima za isti termin. |
| MVP04 | Vlasnička stranica može biti obična, uz postojeći dizajn. Prioritet su lako pregledanje/menjanje termina i rasporeda, ručni unos i redovno otkazivanje; bez dodatnog estetskog razvoja. Dva postojeća kalendara ostaju. |
| MVP05 | Konfliktna objava rasporeda mora biti odbijena, bez tihog ili grupnog otkazivanja. Vlasnik prvo pojedinačno rešava termine dozvoljenim radnjama. Zaštita započetih termina ostaje. |
| MVP06 | Razvoj je na Vule-still-test (`xfbjgxtgvlyndonhlupm`): imejl + lozinka bez potvrde mejla. Konačna potvrda/oporavak čekaju domen i završnu aktivaciju; stariji OTP-only opisi nisu aktuelno uputstvo. |
| MVP07 | Na kraju ostaju produkciona šema/podešavanja, stvarni vlasnik, domen/SMTP/mejl, kontakti, hosting/HTTPS i završni testovi. Testni korisnici/rezervacije se ne kopiraju; primena na produkciju i objava zahtevaju odgovarajuće ovlašćenje. |
| MVP08 | Istorijska granica prethodne predaje: tada samo dokumentacija; korisnik je naknadno nastavio implementaciju i proveru faza 7–10. Bez produkcionih promena, objave, commit-a ili push-a u aktuelnom zadatku. |
| MVP09 | Prijava telefonom i lozinkom ostaje za zaseban završni blok pre produkcije. Sada se ne menja testna prijava imejlom i lozinkom bez potvrde. Konačni identitet, oporavak i verifikacija stvarnog vlasnika moraju se posebno razraditi/proveriti; stariji opis konačne imejl prijave nije nova implementaciona instrukcija. |

Izbacivanje faze 11 ne uklanja privatnost, ovlašćenja, zabranu preklapanja, interne zapise o promenama ni snimke usluge/trajanja. Usluge ostaju prema postojećem katalogu; uređivač usluga nije deo ove isporuke. Rok se skraćuje obimom i jednostavnijim ekranima.

## Razjašnjenje administratorskog interfejsa — 3.11.2026.

- Faza 10 zahteva zaseban direktan ulaz `/administrator` i sopstveno zaglavlje/navigaciju bez javnih „Usluge“, „Lokacije“ i „Moji termini“. Link se ne prikazuje u javnom meniju. Poznavanje linka nije ovlašćenje: ostaju Auth, sesija i vlasničko članstvo.
- Dnevni i sedmodnevni pregled, filteri, kontakt/status, ručni gost, atomsko pomeranje na drugi datum i redovno otkazivanje ostaju obavezni.
- Radno vreme je odvojena radnja od rezervacije klijenta. Konkretni kalendari podržavaju smene, pauze, neradne dane i rad nedeljom.
- Uobičajena nedelja mora imati jasan urednik za buduće nacrte. Promena šablona nikada automatski ne prepisuje postojeće nacrte ili objavljene nedelje.
- Raniji „Ready for review“ za fazu 10 potvrđivao je proverene operacije, ne prihvaćen zaseban interfejs. Novo korisničko prihvatanje ostaje na čekanju; raniji testni dokazi se čuvaju.

## Odgovori 1–30

| Broj | Tema | Potvrđena odluka |
| --- | --- | --- |
| 1 | Naziv | Vule Still |
| 2 | Dizajn | Veoma blizu screenshotovima, uz bolji mobilni prikaz |
| 3 | Sadržaj | Zadržati logo i fotografiju; generički javni kontakti za prototip |
| 4 | Tehnologija | Next.js sa TypeScriptom i Supabase |
| 5 | Frizer | Jedan isti frizer radi na obe lokacije |
| 6 | Radni dani | Početno ponedeljak–subota; administrator menja vreme i lokaciju rada |
| 7 | Praznici | Administrator ručno određuje neradne dane |
| 8 | Usluge | Zajednička ponuda i trajanja: standardne 20, premium 40 minuta |
| 9 | Cene | Bez prikaza cena; plaćanje u salonu |
| 10 | Počeci termina | Po trajanju usluge od početka svakog slobodnog perioda |
| 11 | Priprema | Nema automatske pauze između usluga |
| 12 | Horizont | 14 dana unapred |
| 13 | Najkasnije zakazivanje | Najmanje 15 minuta pre početka |
| 14 | Korisničko otkazivanje | Najmanje 30 minuta pre početka |
| 15 | Pomeranje | Korisnik otkazuje pa rezerviše ponovo; nema posebnog toka pomeranja |
| 16 | Broj rezervacija | Neograničen broj budućih rezervacija bez međusobnog preklapanja |
| 17 | Druga osoba | Dozvoljeno uz ime osobe koja dolazi |
| 18 | Prijava | Jednokratni kod putem imejla |
| 19 | Profil | Ime, prezime i telefon obavezni za korisničku rezervaciju |
| 20 | Sesija | Ponovna prijava posle 30 dana neaktivnosti |
| 21 | Podsetnici | Prvobitno 24 h i 1 h ranije; kasnije izbačeni odgovorima 32 i 41 |
| 22 | Vlasnik | Rezervacije i otkazivanja prati u administratorskom kalendaru |
| 23 | Ručni unos | Administrator može da dodaje i menja rezervacije |
| 24 | Ovlašćenja | Jedan vlasnik sa pristupom obema lokacijama |
| 25 | Statusi | Potvrđena i otkazana |
| 26 | Promena rasporeda | Prikaz pogođenih rezervacija, izričita potvrda otkazivanja i obaveštavanje |
| 27 | Zabrana | Administrator može ručno da zabrani nalogu nove rezervacije |
| 28 | Infrastruktura | Nalozi još nisu potvrđeni; redosled je plan, Supabase, prijava/registracija |
| 29 | Troškovi | Domen se kupuje; slanje poruka treba da ostane besplatno |
| 30 | Migracija | Prazna baza; prethodna aplikacija služi kao referenca |

## Odgovori 31–43

| Broj | Tema | Potvrđena odluka |
| --- | --- | --- |
| 31 | Hosting | Bez mesečne pretplate, uz dozvoljenu komercijalnu upotrebu |
| 32 | Poruke | Potvrde ostaju u aplikaciji; obim imejla dodatno razjašnjen odgovorom 41 |
| 33 | Obim rada | Očekivano 11–20 rezervacija dnevno ukupno |
| 34 | Putovanje | Nema automatskog razmaka; vlasnik određuje prelaz početkom i krajem smena |
| 35 | Objavljivanje | Nedeljni raspored, ali nedelja se otvara za rezervacije tek nakon potvrde administratora |
| 36 | Rokovi vlasnika | Važe isti rokovi kao za korisnika; izuzetak za otkazivanje dodat odgovorom 42 |
| 37 | Ručna rezervacija | Dovoljno je ime klijenta; nalog, telefon i imejl nisu obavezni |
| 38 | Trajanje | Već potvrđene rezervacije zadržavaju prethodno trajanje |
| 39 | Blokiranje | Uz izričitu potvrdu otkazuju se svi budući termini naloga i korisnik se obaveštava |
| 40 | Aktivnost | Računa se na nivou celog naloga, preko svih uređaja |
| 41 | Konačna prijava | Kod putem imejla ostaje; nema imejlova o rezervacijama ili podsetnika |
| 42 | Vanredno otkazivanje | Vlasnik sme da otkaže unutar 30 minuta uz razlog i izričitu potvrdu |
| 43 | Dostava promena | Korisnik ih vidi kada otvori aplikaciju; vlasnik po potrebi zove |

## Predložena tumačenja za implementaciju

Ovo su konkretizacije za pregled, ne dodatni odgovori korisnika. Njihove izmene ne zahtevaju ponovno popunjavanje upitnika.

| Oznaka | Predlog |
| --- | --- |
| P1 | Nedelja traje ponedeljak–nedelja po vremenu Srbije; jedna objava obuhvata obe lokacije istog frizera. |
| P2 | Granica od 14 dana znači današnji datum do datuma danas + 14, uključivo, ali samo unutar objavljenih smena. |
| P3 | Tačno 15 minuta pre početka rezervacija je dozvoljena; tačno 30 minuta pre početka redovno otkazivanje je dozvoljeno. Merodavno je serversko vreme. |
| P4 | Ako danas deo slobodnog perioda već prolazi, termini zadržavaju niz vezan za njegov početak, pa se nedozvoljeni počeci filtriraju. Sat ne pomera ceo niz termina. |
| P5 | Od 3.12.2026. nema automatskog razmaka između lokacija. Smene i rezervacije zajedničkog frizera ne smeju da se preklapaju; vreme prelaza određuje vlasnik kroz raspored. |
| P6 | Izmena rezervacije kod vlasnika u prvoj verziji menja lokaciju/datum/vreme/osobu i kontakt. Promena same usluge radi se kroz otkazivanje i novi unos. Pomerena rezervacija zadržava sačuvano trajanje. |
| P7 | Ručna rezervacija bez naloga ne povezuje se automatski po imenu. U prvoj verziji administrator upravlja njome; automatsko povezivanje sa kasnije nastalim nalogom nije u obimu. |
| P8 | Potvrde, otkazivanja i izmene čuvaju se kao obaveštenja u aplikaciji sa oznakom pročitano/nepročitano. Nema zakazanih podsetnika 24 h/1 h ni push poruka. |
| P9 | Aktivnost znači stvaran autentifikovan zahtev korisnika, a ne pozadinsko osvežavanje tokena. Posle 30 dana neaktivnosti naloga svi prethodni pristupi zahtevaju ponovnu autentifikaciju. Ručna odjava uređaja ga ne prijavljuje ponovo zbog aktivnosti drugog uređaja. |
| P10 | Generički kontakti u prototipu imaju očigledne oznake poput „Adresa — primer“ i ne vode na stvarne tuđe telefone/profil. Pred javno korišćenje zameniti ih ili sakriti. |
| P11 | Ako vlasnik blokira nalog, otkazuju se i njegove rezervacije za druge osobe. Već započete/prošle rezervacije ostaju istorija. Odblokiranje ne vraća otkazane termine. |
| P12 | Objavljen raspored ostaje aktivan dok se ne potvrdi izmenjena verzija. Nacrt ne utiče na postojeće rezervacije; neobjavljena nedelja nije isto što i popunjen dan. |
| P13 | Novi nalozi i postojeći korisnici koriste isti tok imejl + kod. Profil se dopunjava posle verifikacije, pre prve rezervacije. |

## Operativni podaci koji se unose kasnije

Supabase projekat je dostavljen i potvrđen kao nov i prazan: `usokysukvtgtvrtxnjai`, namenjen budućoj produkciji. Početni administratorski mejl je `sekosansebastijan@gmail.com`. Domen, tačni javni kontakti i datum javnog puštanja još nisu dostavljeni. Za javnu aktivaciju potrebni su povezani servisi i provereno slanje kodova. Ostalo vlasništvo nad repozitorijumom, domenom i hostingom treba utvrditi pre kreiranja tih naloga.

## UI plan — 25.11.2026.

Korak 2 uvodi stavke jednog dolaska sa pojedinačnim sačuvanim vrednostima, zbirom trajanja i redosledom po katalogu. Svaka usluga može biti označena jednom; različite stavke se sabiraju bez automatskog spajanja naziva. Jedna osoba, lokacija, početak/kraj, status i ključ zahteva važe za sve stavke. Novi API prihvata listu usluga i pregled svake stavke, dok raniji zahtevi sa jednom uslugom ostaju podržani. Pri nepoznatom ishodu isti ključ se razrešava pre čitanja trenutnog kataloga. UI izbor više usluga čeka korak 3.

Prema [novom planu](PLAN-UI-I-VISE-USLUGA.md), korak 1 privremeno povlači tri postojeće premium usluge pomoću `services.is_active=false`. Ne brišu se niti menjaju njihovi ID-jevi, kategorije, nazivi ili trajanja. Nove javne i ručne rezervacije koriste samo aktivne usluge; istorija, pomeranje i redovno otkazivanje ranijih premium termina ostaju dostupni. Grupe bez stavki se skrivaju; povratak ponude koristi iste kataloške redove. Višestruki izbor ostaje za zasebne korake 2 i 3.

## Dodatne potvrđene odluke tokom pripreme baze

Ovi odgovori imaju prednost nad ranijim neodređenim detaljima. P2 je sada izričito potvrđen.

| Oznaka | Potvrđena odluka |
| --- | --- |
| DB01 | Isplanirati celu bazu, a prvo pripremiti temelj za naloge, administratorski pristup, lokacije i usluge. Jedan zajednički frizer ostaje poseban resurs prema SoW-u. |
| DB02 | Korisnik sam menja svoje ime, prezime i telefon. |
| DB03 | Uz sve rezervacije povezanog korisnika prikazuje se trenutni telefon iz profila, bez čuvanja kopije broja u svakoj rezervaciji. |
| DB04 | Administratoru su za pristup dovoljni verifikovan mejl i posebno dodeljeno ovlašćenje. Pun profil popunjava kada rezerviše kao običan korisnik. |
| DB05 | Nova trajanja usluga su pozitivni umnošci od 10 minuta, bez dodatnog poslovnog maksimuma. Početne vrednosti ostaju 20/40 minuta; cela usluga mora stati u slobodan period smene. |
| DB06 | Ručna rezervacija ima obavezno ime i opcioni telefon; nema mejl kontakta ni otvaranja naloga gostu. |
| DB07 | Administratorsko ovlašćenje čuva se u posebnoj tabeli `admin_memberships`, povezanoj sa Auth ID-jem. |
| DB08 | Prihvatati srpske i međunarodne telefone. Srpski unos može biti lokalni ili sa +381, strani sa međunarodnim kodom; nema SMS verifikacije. |
| DB09 | Horizont uključuje danas i datum danas + 14; na primer 31.10–14.11. |
| DB10 | Cloud Supabase projekat čuva se za buduću produkciju; razvojni i testni podaci treba da budu odvojeni. |
| DB11 | Raditi bez instalacije Dockera; sada pripremiti SQL datoteke. Nije zatražena primena na produkcioni projekat. |
| DB12 | Ne ponavljati pitanja za odluke koje su već potvrđene u planu; pitati samo za stvarno nedostajuće odluke. |
| DB13 | Naknadno je zatraženo da asistent preuzme povezivanje i kreiranje tabela na Supabase-u. Supabase dodatak je povezan, pa je 01.11.2026. primenjen početni paket i podešen Next.js klijent; test korisnici nisu upisivani u cloud. Ovo ažurira raniji status pripreme iz DB11. |

SQL paket i ograničenja opisani su u [Supabase uputstvu](../supabase/README.md). Stvarno kreirane tabele, primenjene migracije i rezultati provera evidentirani su u [zapisniku primene](../supabase/DEPLOYMENT.md). Admin članstvo čeka prvu verifikaciju dogovorenog mejla.
