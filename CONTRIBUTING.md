# Contribuer à BONANA

Merci de l’intérêt porté à la maison de vœux. Le projet est volontairement
léger : Next.js 16 (App Router), React 19, TypeScript, CSS sur mesure, aucune
dépendance d’interface, aucun Remotion ni Hyperframes.

## Mise en route

```bash
npm install
cp .env.example .env.local   # facultatif : sans clés, le partage classique reste actif
npm run dev                  # http://localhost:3000
```

Node.js 24 est recommandé (`.nvmrc`) : les tests importent directement les
modules TypeScript avec `node --test`.

## Avant de proposer une modification

```bash
npm run check   # typecheck + lint + tests + build
```

Les quatre étapes doivent passer. Les tests se trouvent dans `tests/` et
utilisent uniquement `node:test` et `node:assert/strict`.

## Conventions

- **Langue** : interface, contenus et commentaires en français ; identifiants
  et noms de fichiers en anglais ou en français cohérent avec le voisinage.
- **Composants** : composants serveur par défaut, `"use client"` seulement
  lorsqu’un état ou un événement navigateur est nécessaire.
- **Contenu éditorial** : centralisé dans `lib/` (`relations.ts`, `editions.ts`,
  `quotes/`, `templates.ts`, `faq.ts`, `privacy.ts`…) pour rester testable.
- **Styles** : classes `bn-*` dans `app/globals.css`, variables CSS `--paper`,
  `--ink`, `--accent`, `--gold`, `--rule` ; aucune couleur en dur dans les
  composants.
- **Accessibilité** : cibles tactiles de 44 px minimum, focus visible, libellés
  explicites, messages d’état en `role="status"`, respect de
  `prefers-reduced-motion`.
- **Sécurité** : ne jamais accepter d’URL fournie par le client dans
  `POST /api/send` ; le jeton du vœu est toujours reconstruit côté serveur.
- **Confidentialité** : pas de traceur, pas de cookie publicitaire, pas de
  journalisation des coordonnées du destinataire.

## Commits

Un commit par intention claire, au présent et en français :

- `feat:` nouvelle fonctionnalité visible ;
- `fix:` correction de comportement ;
- `refactor:` réorganisation sans changement fonctionnel ;
- `style:` habillage CSS ;
- `a11y:` accessibilité ;
- `docs:` documentation et contenus ;
- `test:` tests ;
- `chore:` configuration et outillage.

## Signaler un problème

Ouvrez une *issue* avec les étapes de reproduction, le navigateur utilisé et,
si possible, une capture. N’incluez jamais de jeton de vœu réel ni de
coordonnées personnelles dans un rapport public.
