# L’envoi anonyme en détail

BONANA peut expédier lui-même le lien d’un vœu par **WhatsApp** ou par **e-mail**.
Le destinataire reçoit un message neutre signé BONANA qui ne contient que le lien :
ni le nom, ni le numéro, ni l’adresse e-mail de l’expéditeur n’y figurent.

```
💌 Un vœu vous attend sur BONANA. Ouvrez-le ici :
https://bonanasky.vercel.app/w/<jeton>
```

Le vœu lui-même n’est jamais stocké : il reste encodé dans le jeton du lien.

## Variables d’environnement

Toutes les variables sont listées dans [`.env.example`](../.env.example).

| Variable | Rôle |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Origine publique utilisée dans les liens envoyés (ex. `https://bonanasky.vercel.app`). |
| `BONANA_MAIL_FROM` | Expéditeur, au format `BONANA <voeux@votredomaine.com>` ou `voeux@votredomaine.com`. |
| `RESEND_API_KEY` | Clé Resend (`re_...`). Prioritaire sur Brevo. |
| `BREVO_API_KEY` | Clé Brevo (`xkeysib-...`). |
| `WHATSAPP_TOKEN` | Jeton permanent de l’application Meta WhatsApp Business. |
| `WHATSAPP_PHONE_NUMBER_ID` | Identifiant du numéro professionnel BONANA. |
| `WHATSAPP_TEMPLATE_NAME` | Nom du modèle approuvé contenant `{{1}}` pour le lien. |
| `WHATSAPP_TEMPLATE_LANG` | Langue du modèle (défaut `fr`). |
| `WHATSAPP_API_VERSION` | Version de l’API Graph (défaut `v21.0`). |
| `WHATSAPP_GATEWAY_URL` | Passerelle HTTP générique (prioritaire sur l’API Cloud). HTTPS obligatoire, `http://localhost` toléré en développement. |
| `WHATSAPP_GATEWAY_TOKEN` | Jeton `Authorization: Bearer ...` envoyé à la passerelle (facultatif). |
| `BONANA_DAILY_SEND_LIMIT` | Plafond quotidien global d’envois (défaut `300`). |

Un canal est considéré comme actif dès que **son** fournisseur est complet. Les
deux canaux sont indépendants : on peut activer WhatsApp sans e-mail, ou
l’inverse. Sans fournisseur configuré, le composeur bascule sur le partage
classique (`wa.me` / `mailto:`) et le site reste pleinement fonctionnel.

## E-mail : Resend

1. Vérifiez le domaine expéditeur dans Resend (enregistrements SPF et DKIM).
2. Créez une clé API et renseignez :
   - `RESEND_API_KEY=re_...`
   - `BONANA_MAIL_FROM=BONANA <voeux@votredomaine.com>`
3. L’appel part vers `POST https://api.resend.com/emails` avec l’en-tête
   `Authorization: Bearer ...`.

## E-mail : Brevo

1. Authentifiez votre domaine dans Brevo.
2. Renseignez :
   - `BREVO_API_KEY=xkeysib-...`
   - `BONANA_MAIL_FROM=voeux@votredomaine.com`
3. L’appel part vers `POST https://api.brevo.com/v3/smtp/email` avec l’en-tête
   `api-key: ...`.

L’e-mail contient une version texte et une version HTML (ivoire, encre et or)
avec un bouton « Ouvrir mon vœu ». Aucune information sur l’expéditeur n’est
ajoutée, et l’adresse du destinataire n’est ni enregistrée ni journalisée.

## WhatsApp : API Cloud (Meta)

1. Créez une application Meta avec le produit **WhatsApp Business** et
   associez un numéro professionnel BONANA.
2. Générez un jeton permanent et notez l’identifiant du numéro :
   - `WHATSAPP_TOKEN=...`
   - `WHATSAPP_PHONE_NUMBER_ID=...`
3. Créez un **modèle de message** approuvé par Meta (catégorie *Utilitaire* ou
   *Marketing*) dont le corps contient une variable unique `{{1}}`, par exemple :

   ```
   💌 Un vœu vous attend sur BONANA. Ouvrez-le ici : {{1}}
   ```

   Puis renseignez `WHATSAPP_TEMPLATE_NAME=bonana_voeu` et, si besoin,
   `WHATSAPP_TEMPLATE_LANG=fr`.

BONANA envoie un message de type `template` avec `{{1}}` remplacé par le lien.
Si aucun nom de modèle n’est fourni, il tente un message `text` libre : Meta
ne le délivre que si le destinataire a écrit au numéro BONANA dans les
24 heures précédentes. Pour un envoi vers n’importe quel numéro, le modèle
approuvé est donc fortement recommandé.

## WhatsApp : passerelle générique

Pour brancher un service tiers (ou un serveur d’envoi dédié), définissez
`WHATSAPP_GATEWAY_URL` (et éventuellement `WHATSAPP_GATEWAY_TOKEN`). BONANA
envoie alors :

```http
POST <WHATSAPP_GATEWAY_URL>
Authorization: Bearer <WHATSAPP_GATEWAY_TOKEN>
Content-Type: application/json

{
  "channel": "whatsapp",
  "from": "BONANA",
  "to": "243812345678",
  "url": "https://bonanasky.vercel.app/w/<jeton>",
  "message": "💌 Un vœu vous attend sur BONANA. Ouvrez-le ici :\nhttps://..."
}
```

Toute réponse `2xx` vaut succès. La passerelle est prioritaire sur l’API Cloud
dès qu’elle est définie et valide.

## Garde-fous

L’API `POST /api/send` applique, dans cet ordre :

1. **Même origine** : `Origin` doit correspondre à l’hôte de la requête ou au
   domaine `NEXT_PUBLIC_SITE_URL` (403 sinon).
2. **Taille** : corps limité à 16 Ko (413 au-delà).
3. **Débit par IP** : 3 envois par minute et 8 par tranche de 10 minutes
   (`Retry-After` fourni avec le 429).
4. **Validation stricte** : mêmes règles que le composeur, honeypot `website`
   obligatoirement vide, jeton reconstruit côté serveur à partir des champs
   nettoyés (aucune URL arbitraire ne peut être injectée).
5. **Capacité** : 503 si le fournisseur du canal n’est pas configuré.
6. **Quota global quotidien** : `BONANA_DAILY_SEND_LIMIT` (300 par défaut).
7. **Appel fournisseur** : délai maximal de 12 secondes, erreur générique 502
   sans détail sensible.

Les compteurs sont en mémoire : chaque instance serverless possède les siens.
Pour un trafic important ou une protection durable, remplacez le stockage de
`lib/rate-limit.ts` par un service partagé (Upstash Redis, Vercel KV…).

## Tester en local

1. Copiez `.env.example` en `.env.local` et renseignez au moins un canal.
2. Lancez `npm run dev` puis composez un vœu.
3. Ou testez l’API directement :

```bash
curl -i -X POST http://localhost:3000/api/send \
  -H "Content-Type: application/json" \
  -H "Origin: http://localhost:3000" \
  -d '{
    "channel": "whatsapp",
    "phone": "+243 812 345 678",
    "relation": "amour",
    "edition": "rouge",
    "message": "Un mot juste pour toi.",
    "sender": "Paterne",
    "anonymous": false,
    "recipient": "Awa",
    "date": "2027-01-01",
    "website": ""
  }'
```

Réponses attendues : `200 {"ok":true,"channel":"whatsapp","provider":"..."}`,
`400` pour une charge invalide, `403` pour une origine étrangère, `422` pour un
contact invalide, `429` en cas de rafale, `503` si le canal n’est pas configuré
ou si le quota est atteint, `502` si le fournisseur refuse l’envoi.

## Lien public pour un groupe

Le mode **Lien public** ne passe pas par `/api/send` : le vœu reste entièrement
dans le lien (`/w/<jeton>`, avec le marqueur `p: 1`). Il est pensé pour être
partagé dans un groupe WhatsApp ou toute conversation :

1. Choisir la pastille « Un groupe » à l’étape 1 (le canal bascule
   automatiquement sur « Lien public »).
2. Écrire le message et signer (ou rester anonyme).
3. Copier le lien ou cliquer sur « Partager dans WhatsApp » : le message
   prérempli contient le lien, et chaque membre du groupe peut l’ouvrir autant
   de fois qu’il le souhaite.

Le lien public reste en `noindex, nofollow`, n’est pas compté et ne stocke
aucune donnée. Toute personne qui le possède peut le lire : c’est le principe
même d’un vœu collectif.

## Comportement de repli

Si le canal choisi n’est pas configuré, ou si l’envoi échoue, BONANA ne bloque
jamais l’utilisateur : le panneau de résultat affiche le lien unique, permet de
le copier, et propose d’ouvrir `wa.me` ou la messagerie pour envoyer depuis son
propre compte (l’expéditeur est alors visible par le destinataire).
