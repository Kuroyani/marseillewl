# Site Web Marseille WL

Site web officiel pour le serveur FiveM Marseille WL.

## Fonctionnalités

- **Navigation multi-pages** : Accueil, Légal, Illégal, Boutique, Nouveautés, Patch Notes
- **Chat IA** : Assistant intelligent pour répondre aux questions fréquentes
- **Design moderne** : Interface responsive et élégante
- **Informations complètes** : Règlement, guides, et toutes les informations du serveur

## Structure

- `index.html` : Structure HTML principale avec toutes les pages
- `styles.css` : Styles CSS pour le design moderne
- `script.js` : JavaScript pour la navigation et le chat IA

## Personnalisation

### Modifier les informations

1. **Discord** : Remplacez `https://discord.gg/marseillewl` par votre vrai lien Discord
2. **Fondateurs** : Modifiez les noms dans la section "Fondateurs" de la page d'accueil
3. **Règlement** : Adaptez les règles dans les sections Légal et Illégal
4. **Boutique** : Modifiez les prix et descriptions des packs
5. **Nouveautés/Patch Notes** : Ajoutez vos propres actualités

### Améliorer le Chat IA

Le chat IA utilise une base de connaissances dans `script.js`. Pour ajouter de nouvelles réponses :

```javascript
'nouvelle_question': {
    keywords: ['mot-clé1', 'mot-clé2'],
    response: 'Votre réponse ici'
}
```

## Utilisation

1. Ouvrez `index.html` dans un navigateur web
2. Naviguez entre les pages via le menu
3. Cliquez sur "💬 Chat IA" pour ouvrir l'assistant
4. Posez vos questions dans le chat

## Déploiement

Pour mettre le site en ligne :

1. Uploadez tous les fichiers sur votre hébergeur web
2. Assurez-vous que `index.html` est à la racine
3. Le site fonctionne sans serveur backend (100% client-side)

## Support

Pour toute question ou problème, contactez l'équipe d'administration de Marseille WL.


