import { OptOutForm } from '@/components/engagement/OptOutForm'

export function PrivacyPage() {
   return (
      <div className="mx-auto w-full max-w-2xl">
         <p className="inline-flex items-center rounded-full border border-teal-900/15 bg-teal-900/5 px-3 py-1 text-xs font-medium tracking-wide text-teal-900">
            Ochrana údajov
         </p>
         <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">Ochrana osobných údajov</h1>
         <p className="mt-3 text-sm leading-relaxed text-stone-600">
            Tieto informácie popisujú, ako Ostane z nájmu spracúva osobné údaje. Platí pre webovú kalkulačku, účet, prihlásenie na novinky a formulár nápadov.
         </p>
         <p className="mt-2 text-xs text-stone-500">Posledná aktualizácia: 4. november 2026</p>

         <div className="mt-10 space-y-8 text-sm leading-relaxed text-stone-600">
            <section>
               <h2 className="text-base font-semibold tracking-tight text-stone-900">Prevádzkovateľ</h2>
               <p className="mt-2">
                  Prevádzkovateľom osobných údajov je <span className="font-medium text-stone-800">G-Code s. r. o.</span> so sídlom:
               </p>
               <ul className="list-none pl-5 py-2">
                  <li>Kráľová nad Váhom 369</li>
                  <li>925 91 Kráľová nad Váhom</li>
                  <li>IČO: 55137857</li>
                  <li>DIČ: 2121890496</li>
               </ul>
               <p className="mt-2">
                  Žiadosti o prístup, opravu, výmaz, obmedzenie spracúvania, prenosnosť, námietku alebo odvolanie súhlasu pošlite písomne na túto adresu.
               </p>
            </section>

            <section>
               <h2 className="text-base font-semibold tracking-tight text-stone-900">Aké údaje spracúvame</h2>
               <p className="mt-2">
                  Spracúvame len údaje, ktoré nám sami odošlete, a krátkodobé technické údaje potrebné na ochranu formulárov. Údaje nepredávame a nepoužívame ich na
                  reklamu.
               </p>
               <ul className="mt-3 list-disc space-y-3 pl-5">
                  <li>
                     <span className="font-medium text-stone-800">Novinky e-mailom.</span> Uložíme e-mailovú adresu (malými písmenami) a čas, kedy ste udelili súhlas.
                     Neukladáme, z ktorej stránky ste sa prihlásili. Účel: krátke správy o nových funkciách Ostane z nájmu. Právny základ: súhlas podľa čl. 6 ods. 1 písm.
                     a) GDPR, ktorý udeľujete zaškrtnutím políčka v formulári.
                  </li>
                  <li>
                     <span className="font-medium text-stone-800">Nápady.</span> Uložíme text správy a e-mail, len ak ho vyplníte. Účel: prečítať návrh a v prípade
                     e-mailu naň odpovedať. Právny základ: oprávnený záujem podľa čl. 6 ods. 1 písm. f) GDPR zlepšovať produkt. E-mail pri nápade je voliteľný.
                  </li>
                  <li>
                     <span className="font-medium text-stone-800">Kalkulačka.</span> Čísla nájmu a výdavkov zostávajú vo vašom prehliadači pod kľúčom{' '}
                     <code className="rounded bg-stone-100 px-1 py-0.5 text-xs text-stone-700">ostaneznajmu.calculator.draft</code> a po jednej hodine sa zahodia. Na
                     server ich neposielame a nikde inde ich neukladáme.
                  </li>
                  <li>
                     <span className="font-medium text-stone-800">Účet.</span> Pri registrácii uložíme meno, ktoré uvediete (môže to byť prezývka), e-mail a hash hesla.
                     Jazyk účtu je slovenčina. Účel: prihlásenie a neskôr uloženie výpočtu. Právny základ: plnenie zmluvy podľa čl. 6 ods. 1 písm. b) GDPR.
                  </li>
                  <li>
                     <span className="font-medium text-stone-800">Technické údaje.</span> IP adresu do databázy nezapisujeme. Na obmedzenie zneužitia formulárov ju držíme
                     v pamäti procesu najviac 15 minút. Poskytovateľ hostingu môže krátkodobo evidovať spojenia vo vlastných prevádzkových záznamoch.
                  </li>
               </ul>
               <p className="mt-3">
                  E-mail je potrebný len na prihlásenie k novinkám. Bez súhlasu a e-mailu vás na zoznam nezaradíme. Kalkulačku a nápad bez e-mailu môžete použiť aj tak.
               </p>
            </section>

            <section>
               <h2 className="text-base font-semibold tracking-tight text-stone-900">Ako dlho ich držíme</h2>
               <ul className="mt-2 list-disc space-y-2 pl-5">
                  <li>Údaje účtu držíme, kým účet nezrušíte alebo kým nepožiadate o vymazanie.</li>
                  <li>E-mail na novinky držíme, kým súhlas neodvoláte alebo kým rozosielanie noviniek neskončí. Potom ho vymažeme.</li>
                  <li>Nápad držíme, kým ho použijeme pri plánovaní alebo kým požiadate o výmaz, najdlhšie 24 mesiacov.</li>
                  <li>Koncept kalkulačky v prehliadači vyprší po jednej hodine. Môžete ho vymazať aj vymazaním údajov webu v prehliadači.</li>
               </ul>
            </section>

            <section>
               <h2 className="text-base font-semibold tracking-tight text-stone-900">Komu ich poskytujeme</h2>
               <p className="mt-2">
                  Aplikácia a databáza PostgreSQL bežia u sprostredkovateľa Render (Render Services, Inc.). Render spracúva údaje podľa našich pokynov na prevádzku
                  služby.
               </p>
               <p className="mt-2">
                  Ak je databáza umiestnená mimo EHP, prenos je pokrytý zmluvnými podmienkami o spracúvaní údajov a štandardnými zmluvnými doložkami, ktoré Render
                  používa.
               </p>
               <p className="mt-2">Údaje neposkytujeme iným tretím stranám na ich vlastné účely.</p>
            </section>

            <section>
               <h2 className="text-base font-semibold tracking-tight text-stone-900">Vaše práva</h2>
               <p className="mt-2">Máte právo:</p>
               <ul className="mt-2 list-disc space-y-2 pl-5">
                  <li>na prístup k osobným údajom, ich opravu a výmaz,</li>
                  <li>na obmedzenie spracúvania,</li>
                  <li>na prenosnosť e-mailu z prihlásenia na novinky,</li>
                  <li>namietať proti spracúvaniu nápadov na základe oprávneného záujmu,</li>
                  <li>kedykoľvek odvolať súhlas s novinkami, bez vplyvu na zákonnosť spracúvania pred odvolaním. Na to slúži formulár nižšie.</li>
               </ul>
               <p className="mt-3">
                  Po odhlásení e-mail zo zoznamu noviniek vymažeme a z nápadov ho odstránime. Text nápadu ostáva. Ďalšie žiadosti o prístup, opravu alebo výmaz pošlite
                  písomne na adresu sídla.
               </p>
               <p className="mt-2">
                  Máte právo podať sťažnosť Úradu na ochranu osobných údajov Slovenskej republiky, Hraničná 12, 820 07 Bratislava 27,{' '}
                  <a
                     href="https://dataprotection.gov.sk"
                     className="font-medium text-teal-900 underline decoration-teal-900/30 underline-offset-2 hover:decoration-teal-900"
                  >
                     dataprotection.gov.sk
                  </a>
                  .
               </p>
               <p className="mt-2">
                  Neprijímame rozhodnutia založené výlučne na automatizovanom spracúvaní, ktoré by mali právne účinky alebo vás obdobne významne ovplyvnili.
               </p>
            </section>

            <section>
               <h2 className="text-base font-semibold tracking-tight text-stone-900">Odhlásenie</h2>
               <p className="mt-2">
                  Zadajte e-mail, ktorým ste sa prihlásili na novinky alebo ste ho uviedli pri nápade. Zo zoznamu noviniek ho vymažeme a pri nápadoch ho odstránime. Text
                  nápadu ostáva.
               </p>
               <OptOutForm />
            </section>

            <section>
               <h2 className="text-base font-semibold tracking-tight text-stone-900">Súbory cookie</h2>
               <p className="mt-2">
                  Po registrácii alebo prihlásení uložíme jeden relačný súbor cookie. Je <span className="font-medium text-stone-800">HttpOnly</span>, takže ho JavaScript
                  na stránke neprečíta. Slúži len na to, aby server vedel, že ste prihlásený. Analytické ani reklamné súbory cookie nepoužívame. Koncept kalkulačky je v
                  lokálnom úložisku prehliadača, nie v cookie.
               </p>
            </section>
         </div>
      </div>
   )
}
