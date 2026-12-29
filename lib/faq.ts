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
      a: "Vous composez votre vœu en quelques secondes : un lien (my crush, ma famille, un ami…), un petit message, votre prénom ou l’anonymat, un écrin. BONANA fabrique ensuite un lien unique qui contient le vœu. Vous l’envoyez par WhatsApp, par e-mail ou vous le partagez comme vous voulez.",
    },
    {
      q: "Faut-il créer un compte ?",
      a: "Non. Aucune inscription, aucun mot de passe, aucune application à installer. Le formulaire fonctionne directement dans votre navigateur, sur téléphone comme sur ordinateur.",
    },
    {
      q: "Mes données sont-elles stockées ?",
      a: "Non. Le message, les prénoms et l’écrin sont encodés dans le lien lui-même. Rien n’est enregistré dans une base de données. Gardez simplement votre lien précieux : toute personne qui le possède peut ouvrir le vœu.",
    },
    {
      q: "BONANA est-il gratuit ?",
      a: "Oui, entièrement gratuit et sans publicité. Vous pouvez créer autant de vœux que vous le souhaitez, pour toutes les occasions.",
    },
    {
      q: "Comment envoyer mon vœu par WhatsApp ?",
      a: "Choisissez l’onglet WhatsApp, saisissez le numéro du destinataire avec l’indicatif pays (par exemple +243 812 345 678), puis cliquez sur « Envoyer sur WhatsApp ». WhatsApp s’ouvre avec votre vœu et son lien prêts à partir. Vous pouvez aussi copier le lien pour l’envoyer vous-même.",
    },
    {
      q: "Comment envoyer mon vœu par e-mail ?",
      a: "Choisissez l’onglet E-mail, entrez l’adresse du destinataire puis cliquez sur « Ouvrir mon e-mail ». Votre messagerie s’ouvre avec l’objet et le texte déjà rédigés, lien compris. Il ne reste qu’à appuyer sur Envoyer. Le lien est également copié pour vous permettre de le partager autrement.",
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
