# BONANA — Le luxe d’un mot juste

Maison de vœux de haute couture : choisissez un lien du cœur, écrivez un mot
juste, offrez un écrin, puis laissez **BONANA** livrer le vœu — par lien unique,
par WhatsApp ou par e-mail, **de façon anonyme**. Le destinataire découvre une
lettre numérique et peut, à son tour, souhaiter quelque chose à quelqu’un
d’autre.

- Site en production : <https://bonanasky.vercel.app>
- Dépôt : <https://github.com/plwam/BONANA>
- Projet Vercel : **BONANASKY**
- Stack : Next.js 16 (App Router, Turbopack), React 19, TypeScript, CSS sur
  mesure (aucun framework UI), `lucide-react`, tests natifs Node (`node --test`).

## Ce que sait faire le site

### Composer un vœu
1. **À qui pensez-vous ?** 9 liens : `crush`, `amour`, `famille`, `friend`,
   `bestfriend`, `collegue`, `fratrie`, `groupe`, `moi` (le ton, les exemples
   de messages et les citations s’adaptent).
2. **Votre petite phrase** : 280 caractères maximum, compteur en direct,
   27 formules d’inspiration et une bibliothèque de 40 citations (4 tons × 10)
   utilisables en un clic directement dans le message.
3. **Qui l’envoie ?** prénom en signature (40 caractères) ou case
   « Rester anonyme » : le lien porte alors « Quelqu’un qui pense à toi ».
4. **Choisissez l’écrin** : `Ivoire`, `Minuit`, `Rouge`, `Aurore` — chacun avec
   sa palette, son image et ses variables CSS (`--wx-*`). L’aperçu se met à
   jour en direct.
5. **Comment l’envoyer ?**
   - **Lien public** : le vœu est encodé dans l’URL `/w/<jeton>` ; aucune base
     de données, aucun compte. Choisi avec la pastille « Un groupe », ce lien
     se partage tel quel dans un groupe WhatsApp : chaque membre qui clique
     découvre le vœu, autant de fois qu’il le souhaite, et le message WhatsApp
     prérempli invite à choisir le groupe.
   - **WhatsApp anonyme** : BONANA envoie lui-même le lien depuis son compte
     WhatsApp ; le destinataire ne voit ni le numéro ni le nom de l’expéditeur.
   - **E-mail anonyme** : BONANA expédie un e-mail signé BONANA contenant
     uniquement le lien ; l’adresse de l’expéditeur n’est jamais montrée.

### La page destinataire (`/w/<jeton>`)
- Lettre mise en scène dans la palette de l’écrin (image, sceau, date, relation,
  signature ou anonymat).
- Vœu collectif : badge « Vœu collectif », en-tête « À vous tous, » ou nom du
  groupe, et rappel que chaque membre peut ouvrir le lien.
- Actions discrètes : copier le lien, partager (Web Share), envoyer sur WhatsApp,
  imprimer (feuille d’impression dédiée).
- Section « À votre tour » avec le bouton **« Souhaiter à quelqu’un d’autre à
  mon tour »** qui renvoie vers `/?ref=voeu&edition=<écrin>#composer`.
- Jeton invalide → écran 404 éditorial ; métadonnées `noindex, nofollow`,
  en-tête `X-Robots-Tag` et règle `robots.txt` pour `/w/`.
- Aperçu social dynamique (`/w/<jeton>/opengraph-image`) généré avec la palette
  de l’écrin et la lettre.

### Envoi anonyme : comment ça marche

Le navigateur n’ouvre plus WhatsApp ni la messagerie de l’utilisateur quand le
service d’envoi anonyme est configuré : il appelle l’API du site
(`POST /api/send`), qui valide le vœu, reconstruit le jeton côté serveur (aucune
URL arbitraire ne peut être injectée) et expédie un message **neutre** :

```
💌 Un vœu vous attend sur BONANA. Ouvrez-le ici :
https://bonanasky.vercel.app/w/<jeton>
```

Le message ne contient ni prénom, ni numéro, ni e-mail de l’expéditeur. Seul le
lien est partagé ; le contenu du vœu reste dans le jeton.

Si aucun fournisseur n’est configuré (ou si l’envoi échoue), le site retombe
proprement sur le partage classique : ouverture de `wa.me` ou `mailto:` avec le
message prérempli, et le lien reste copiable.

#### Activer l’envoi anonyme

Toutes les variables sont documentées dans [`.env.example`](./.env.example).
Le guide pas à pas (configuration des fournisseurs, modèle WhatsApp Meta,
passerelle générique, garde-fous et test `curl`) se trouve dans
[`docs/ENVOI-ANONYME.md`](./docs/ENVOI-ANONYME.md).

**E-mail** — au choix :
- **Resend** : `RESEND_API_KEY` + `BONANA_MAIL_FROM="BONANA <voeux@votredomaine.com>"`
  (domaine vérifié chez Resend).
- **Brevo** : `BREVO_API_KEY` + `BONANA_MAIL_FROM`.

**WhatsApp** — au choix :
- **API WhatsApp Cloud (Meta)** : `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`,
  et un modèle approuvé `WHATSAPP_TEMPLATE_NAME` (par défaut langue `fr`) dont le
  corps contient `{{1}}`, remplacé par le lien. Sans modèle, le site envoie un
  message texte libre, qui n’aboutit que si le destinataire a écrit au numéro
  BONANA dans les 24 dernières heures (règle Meta).
- **Passerelle HTTP générique** : `WHATSAPP_GATEWAY_URL` (et éventuellement
  `WHATSAPP_GATEWAY_TOKEN`). BONANA envoie un `POST` JSON
  `{ channel: "whatsapp", from: "BONANA", to, url, message }` ; toute réponse
  `2xx` vaut succès. Utile pour brancher un service d’envoi WhatsApp tiers ou un
  serveur dédié.

**Garde-fous de l’API** (`app/api/send/route.ts`) :
- validation stricte de la charge utile (mêmes règles que le composeur) ;
- honeypot anti-robot (`website`) ;
- même origine uniquement (`Origin`/`Host` ou domaine configuré) ;
- limitation de débit en mémoire : 3 envois/minute et 8/10 minutes par IP,
  plafond quotidien global `BONANA_DAILY_SEND_LIMIT` (300 par défaut) ;
- aucune donnée de vœu ni coordonnée journalisée ;
- réponses `Cache-Control: no-store` et `X-Robots-Tag: noindex`.

> En environnement serverless, chaque instance a son propre compteur mémoire :
> pour un trafic important, ajoutez un limiteur durable (par exemple Upstash
> Redis) derrière `consumeRateLimit`.

### Le reste du site
- Page d’accueil éditoriale : hero, manifeste, écrins (avec « Voir un exemple »
  par écrin), rituel en 4 étapes, bibliothèque de citations, galerie,
  témoignages, FAQ, clôture.
- Thème clair/sombre sans flash (`bonana-theme`, `data-theme`), grain, curseur
  doré, filet de progression de lecture, animations douces respectant
  `prefers-reduced-motion`.
- Accessibilité : lien d’évitement, focus visible, dialogue mobile avec piège de
  focus et fermeture par `Échap`, onglets de canal au clavier, erreurs reliées
  aux champs (`aria-describedby`, `aria-invalid`), contrastes soignés.
- Pages utilitaires : `/confidentialite` (politique de confidentialité),
  `not-found`, `error`, `global-error`, écrans de chargement dédiés.
- SEO technique : Open Graph et Twitter Cards générés (`ImageResponse`), icônes
  SVG/PNG/maskable/Apple, `manifest.webmanifest`, `robots.txt`, `sitemap.xml`,
  JSON-LD `WebSite` + `Organization` + `WebApplication` + `FAQPage`.
- Sécurité : en-têtes `Content-Security-Policy`-compatibles, `Referrer-Policy`,
  `Permissions-Policy`, `X-Content-Type-Options`, `X-Frame-Options`, `noindex`
  sur `/w/*` (`next.config.ts`).
- Aucun Remotion ni Hyperframes dans ce dépôt.

## Le jeton de vœu (`lib/wish.ts`)

Un vœu est un petit objet JSON encodé en base64url (UTF-8 strict) :

```json
{ "v": 1, "t": "amour", "e": "rouge", "m": "Message…", "n": "Paterne", "r": "Awa", "d": "2027-01-01" }
```

- `v` version (1), `t` relation, `e` écrin, `m` message (1–280 après nettoyage),
  `n` signature (40 max, absente si anonyme), `a: 1` anonymat, `r` destinataire
  (40 max), `d` date `AAAA-MM-JJ`.
- `decodeWish` valide strictement (longueur ≤ 4096, caractères base64url,
  version, listes fermées, UTF-8, message non vide, expéditeur requis sauf
  anonyme, date réelle) et renvoie `null` sinon.
- `validateDraft`, `cleanMessage`, `cleanSingleLine`, `normalizePhone`
  (international, 8–15 chiffres, indicatif obligatoire, pas de `0` initial),
  `isValidEmail`, `buildWhatsAppUrl`, `buildMailtoUrl`,
  `buildInvitationText`, `buildEmailSubject`, `buildEmailBody`, `formatWishDate`.

## Structure du projet

```
app/
  layout.tsx, globals.css
  error.tsx, global-error.tsx, not-found.tsx
  opengraph-image.tsx, twitter-image.tsx, icon.svg, apple-icon.png
  manifest.ts, robots.ts, sitemap.ts
  (accueil)/page.tsx             page d'accueil
  (accueil)/loading.tsx          écran de chargement de l'accueil
  confidentialite/page.tsx
  api/send/route.ts              API d'envoi anonyme
  w/[token]/page.tsx             page destinataire (noindex, 404 si jeton invalide)
  w/[token]/opengraph-image.tsx  aperçu social dynamique
components/
  WishComposer.tsx, WishExperience.tsx, WishActions.tsx, WishNotFound.tsx
  composer/ (StepHeader, FieldError, RelationPicker, MessageField,
             SignatureFields, EditionField, DeliveryField, WishPreview,
             ShareResult)
  Header, Footer, Hero, Manifesto, Editions, EditionPicker, Ritual,
  QuoteLibrary, Gallery, Testimonials, Faq, Closing, Marquee, Logo,
  ThemeToggle, Pointer, Reveal, ScrollProgress
lib/
  wish.ts, types.ts, relations.ts, editions.ts, quotes.ts, templates.ts,
  faq.ts, testimonials.ts, gallery.ts, footer.ts, nav.ts, seo.ts, theme.ts,
  events.ts, clipboard.ts, samples.ts, privacy.ts, home-params.ts,
  structured-data.ts, og-fonts.ts
  delivery.ts, rate-limit.ts, send-email.ts, send-whatsapp.ts
assets/fonts/   polices woff + licences OFL pour les images sociales
public/images/  16 photographies Pexels
public/icons/   icônes 192, 512 et maskable
tests/          tests natifs Node
```

## Développement

Prérequis : Node.js ≥ 20.9 (Node 24 recommandé, nécessaire pour exécuter les
tests qui importent directement les fichiers TypeScript).

```bash
npm install
cp .env.example .env.local   # facultatif : sans clés, le partage classique reste actif
npm run dev                  # http://localhost:3000
```

Scripts :

| Script | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production |
| `npm run start` | Serveur de production |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test` | Tests natifs `node --test tests/*.test.mjs` |
| `npm run check` | typecheck + lint + test + build |

## Tests

```bash
npm test
```

- `tests/wish.test.mjs` : encodage/décodage, validation, nettoyage, téléphones,
  e-mails, liens de partage, vœux publics de groupe, dates, troncature.
- `tests/delivery.test.mjs` : validation serveur de l’envoi anonyme, messages
  neutres, échappement HTML, origine autorisée, limiteur de débit, quota
  quotidien, charges utiles et gestion d’erreurs Resend/Brevo et
  WhatsApp Cloud/passerelle (19 tests).
- `tests/api-send.test.mjs` : route `POST /api/send` de bout en bout (méthodes
  refusées, origine, honeypot, 503 sans fournisseur, envoi via passerelle,
  échec fournisseur, débit par IP, quota quotidien).
- `tests/content.test.mjs` : citations, relations, formules, exemples, données
  structurées et FAQ.
- `tests/wish-meta.test.mjs`, `tests/routes.test.mjs` : métadonnées d’un vœu,
  normalisation d’URL, manifeste PWA, `robots.txt`, sitemap et icônes.
- `tests/draft.test.mjs`, `tests/theme.test.mjs` : brouillon local et thème.
- `tests/clipboard.test.mjs`, `tests/events.test.mjs`, `tests/og-fonts.test.mjs`,
  `tests/privacy.test.mjs` : presse-papiers, événements internes, polices Open
  Graph, politique de confidentialité et FAQ.

Voir aussi [`CONTRIBUTING.md`](./CONTRIBUTING.md) pour les conventions et la
liste des commandes avant de proposer une modification.

## Déploiement (Vercel — BONANASKY)

1. Renseignez les variables d’environnement dans le projet Vercel (section
   « Envoi anonyme » ci-dessus). Sans clés, le site fonctionne en mode partage
   classique.
2. Déployez :

```bash
vercel link --yes --project bonanasky
vercel env add RESEND_API_KEY production      # etc.
vercel deploy --prod --yes
```

3. Vérifiez `/`, `/confidentialite`, un lien `/w/<jeton>` valide, un jeton
   invalide (404), `/opengraph-image`, `/sitemap.xml`, `/robots.txt`,
   `/manifest.webmanifest`.

## Confidentialité

BONANA ne stocke aucun vœu et n’utilise aucun cookie publicitaire ni traceur.
Le vœu vit dans le lien (jeton non chiffré : toute personne possédant le lien
peut le lire). La seule préférence locale est `bonana-theme`. L’envoi anonyme
transmet le lien à un prestataire (Resend/Brevo et Meta/passerelle) sans
conserver les coordonnées. Détails complets sur `/confidentialite`.

## Crédits

Les photographies proviennent de Pexels ; les polices Bodoni Moda et Manrope
sont sous licence SIL Open Font License (voir `assets/fonts/`). Le site
n’affiche aucun lien externe vers son dépôt de code.
