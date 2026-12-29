export interface FaqItem {
  q: string;
  a: string;
}

export const faq = {
  eyebrow: "Questions",
  title: "Tout ce qu’il faut savoir avant d’envoyer.",
  intro:
    "BONANA est pensé pour être simple, privé et sans mauvaise surprise. Voici les réponses aux questions les plus fréquentes.",
  items: [
    {
      q: "Comment fonctionne BONANA ?",
      a: "Vous composez votre vœu en quelques secondes : un lien (my crush, ma famille, un ami, un groupe…), un petit message, votre prénom ou l’anonymat, un écrin. BONANA fabrique ensuite un lien unique qui contient le vœu. Vous l’envoyez par WhatsApp, par e-mail ou vous le partagez comme vous voulez.",
    },
    {
      q: "Puis-je envoyer un vœu à un groupe WhatsApp ?",
      a: "Oui. Choisissez la pastille « Un groupe » à la première étape, puis gardez le mode « Lien public » à l’étape 5. BONANA génère un lien unique que vous pouvez partager dans votre groupe WhatsApp : chaque membre qui clique découvre le vœu, autant de fois qu’il le souhaite. Le lien n’est pas indexé par les moteurs de recherche et aucune donnée n’est stockée, mais toute personne qui le possède peut l’ouvrir : ne le diffusez qu’aux personnes concernées.",
    },
    {
      q: "Faut-il créer un compte ?",
      a: "Non. Aucune inscription, aucun mot de passe, aucune application à installer. Le formulaire fonctionne directement dans votre navigateur, sur téléphone comme sur ordinateur.",
    },
    {
      q: "Mes données sont-elles stockées ?",
      a: "Non. Le message, les prénoms et l’écrin sont encodés dans le lien lui-même. Rien n’est enregistré dans une base de données. Si vous choisissez l’envoi anonyme par WhatsApp ou par e-mail, le numéro ou l’adresse du destinataire sert uniquement à remettre le lien, puis il est oublié.",
    },
    {
      q: "Le destinataire voit-il mon numéro ou mon adresse e-mail ?",
      a: "Non. Pour l’envoi anonyme, BONANA expédie lui-même le lien depuis ses propres comptes WhatsApp et e-mail : le destinataire reçoit un message signé BONANA qui ne contient que le lien du vœu. Ni votre numéro, ni votre adresse e-mail, ni votre nom (si vous avez choisi « Rester anonyme ») ne lui sont communiqués.",
    },
    {
      q: "Y a-t-il une limite pour l’envoi anonyme ?",
      a: "Pour éviter les abus, BONANA limite les envois anonymes à 3 par minute et 8 par tranche de 10 minutes pour un même appareil, avec un plafond quotidien global. Si la limite est atteinte, le lien unique reste disponible : vous pouvez le copier ou l’envoyer vous-même depuis WhatsApp ou votre messagerie.",
    },
    {
      q: "Mon brouillon est-il conservé ?",
      a: "Oui, sur votre appareil uniquement : tant que vous n’avez pas envoyé le vœu, BONANA garde votre texte et votre écrin dans le stockage local de votre navigateur pour vous permettre de reprendre la rédaction plus tard. Le numéro WhatsApp et l’adresse e-mail du destinataire n’y sont jamais enregistrés, et le brouillon s’efface dès l’envoi ou via le bouton « Effacer ».",
    },
    {
      q: "BONANA est-il gratuit ?",
      a: "Oui, entièrement gratuit et sans publicité. Vous pouvez créer autant de vœux que vous le souhaitez, pour toutes les occasions.",
    },
    {
      q: "Comment envoyer mon vœu par WhatsApp ?",
      a: "Choisissez l’onglet WhatsApp et saisissez le numéro du destinataire avec l’indicatif pays (par exemple +226 70 00 00 00). BONANA envoie alors le lien de façon anonyme depuis son propre compte WhatsApp : vous n’avez rien d’autre à faire. Si l’envoi direct n’est pas disponible sur votre installation, WhatsApp s’ouvre avec votre vœu et son lien prêts à partir. Vous pouvez aussi copier le lien pour l’envoyer vous-même.",
    },
    {
      q: "Comment envoyer mon vœu par e-mail ?",
      a: "Choisissez l’onglet E-mail, entrez l’adresse du destinataire puis validez : BONANA expédie un e-mail anonyme depuis sa propre adresse, avec le lien du vœu et rien d’autre. Votre adresse n’est jamais montrée. Si l’envoi direct n’est pas disponible, votre messagerie s’ouvre avec l’objet et le texte déjà rédigés, lien compris.",
    },
    {
      q: "Le lien expire-t-il ?",
      a: "Non. Le lien ne dépend d’aucun serveur de stockage : tant que le site BONANA est en ligne, votre vœu reste accessible. Vous pouvez l’envoyer aujourd’hui, il sera encore là pour les prochaines occasions.",
    },
    {
      q: "Puis-je rester anonyme ?",
      a: "Bien sûr. Cochez « Rester anonyme » : votre prénom n’est alors ni demandé, ni inscrit dans le lien. Le destinataire verra simplement « Quelqu’un qui pense à toi ».",
    },
    {
      q: "Puis-je modifier mon vœu après l’envoi ?",
      a: "Comme le vœu vit dans le lien, chaque lien correspond à une version figée. Pour corriger un mot ou changer d’écrin, composez un nouveau vœu : vous obtiendrez un nouveau lien à partager.",
    },
    {
      q: "Y a-t-il une limite de longueur ?",
      a: "Le message est limité à 280 caractères, comme un SMS poétique : assez pour émouvoir, assez court pour être lu d’un seul regard. Les prénoms sont limités à 40 caractères.",
    },
    {
      q: "Le destinataire peut-il répondre ou souhaiter à quelqu’un d’autre ?",
      a: "Oui. En ouvrant son vœu, le destinataire voit un bouton « Souhaiter à quelqu’un d’autre à mon tour » qui le conduit directement au composeur. La chaîne de gentillesse ne s’arrête jamais.",
    },
    {
      q: "Le vœu s’affiche-t-il correctement sur mobile ?",
      a: "Oui. La page du vœu et le composeur sont conçus d’abord pour le téléphone, avec des contrastes soignés, une navigation au clavier et une version allégée si vous préférez réduire les animations.",
    },
  ] satisfies FaqItem[],
};
