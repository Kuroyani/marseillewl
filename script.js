// Fonction pour récupérer le nombre de joueurs
async function fetchPlayerCount() {
    const serverId = '7y3d8b'; // ID du serveur depuis cfx.re/join/7y3d8b
    const playerCountElement = document.getElementById('playerCount');
    const playerMaxElement = document.getElementById('playerMax');
    const counterElement = document.getElementById('playerCounter');
    
    try {
        // API CFX pour récupérer les infos du serveur
        const response = await fetch(`https://servers-frontend.fivem.net/api/servers/single/${serverId}`, {
            method: 'GET',
            headers: {
                'Accept': 'application/json'
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            const players = data.Data?.clients || 0;
            const maxPlayers = data.Data?.sv_maxclients || 128;
            
            if (playerCountElement) {
                playerCountElement.textContent = players;
            }
            if (playerMaxElement) {
                playerMaxElement.textContent = maxPlayers;
            }
            if (counterElement) {
                counterElement.classList.remove('loading');
            }
        } else {
            // Fallback si l'API ne répond pas
            if (playerCountElement) {
                playerCountElement.textContent = '-';
            }
        }
    } catch (error) {
        console.error('Erreur lors de la récupération du nombre de joueurs:', error);
        // En cas d'erreur, on affiche "-"
        if (playerCountElement) {
            playerCountElement.textContent = '-';
        }
        if (counterElement) {
            counterElement.classList.remove('loading');
        }
    }
}

// Navigation entre les pages
document.addEventListener('DOMContentLoaded', function() {
    // Charger le nombre de joueurs au démarrage
    const counterElement = document.getElementById('playerCounter');
    if (counterElement) {
        counterElement.classList.add('loading');
    }
    fetchPlayerCount();
    
    // Mettre à jour toutes les 30 secondes
    setInterval(fetchPlayerCount, 30000);
    const navLinks = document.querySelectorAll('.nav-link');
    const pages = document.querySelectorAll('.page');

    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            
            // Mettre à jour les liens actifs
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
            
            // Afficher la page cible
            pages.forEach(page => {
                page.classList.remove('active');
            });
            document.getElementById(targetId).classList.add('active');
            
            // Scroll en haut
            window.scrollTo(0, 0);
        });
    });

    // Chat IA
    const chatToggle = document.getElementById('chatToggle');
    const chatContainer = document.getElementById('chatContainer');
    const chatClose = document.getElementById('chatClose');
    const chatInput = document.getElementById('chatInput');
    const chatSend = document.getElementById('chatSend');
    const chatMessages = document.getElementById('chatMessages');

    chatToggle.addEventListener('click', function() {
        chatContainer.classList.add('active');
    });

    chatClose.addEventListener('click', function() {
        chatContainer.classList.remove('active');
    });

    // Système de mémoire et contexte
    let conversationHistory = [];
    let conversationContext = {};

    // Base de connaissances sémantique pour l'IA
    const knowledgeBase = {
        'rejoindre': {
            keywords: ['rejoindre', 'connecter', 'connexion', 'comment', 'comment faire', 'whitelist', 'candidature', 'postuler', 'comment entrer', 'comment jouer'],
            priority: 10,
            response: 'Pour rejoindre Marseille WL (serveur Whitelist) :\n\n1️⃣ Rejoignez notre Discord officiel : https://discord.gg/marseillewl\n2️⃣ Remplissez le formulaire de candidature disponible sur le Discord\n3️⃣ Attendez la validation de votre candidature (24-48h)\n4️⃣ Une fois accepté, utilisez le lien de connexion fourni\n5️⃣ Attendez que la map se charge complètement\n6️⃣ Assurez-vous que votre micro est activé\n\n⚠️ Important : Marseille WL est un serveur Whitelist, l\'accès n\'est pas libre ! Une candidature est obligatoire.'
        },
        'discord': {
            keywords: ['discord', 'serveur discord', 'lien discord', 'discord link', 'discord serveur', 'rejoindre discord'],
            priority: 9,
            response: 'Le lien Discord de Marseille WL est : https://discord.gg/marseillewl\n\n📋 Sur le Discord vous trouverez :\n• Les candidatures pour la Whitelist\n• Le support technique et l\'aide\n• Les annonces et actualités du serveur\n• Les patch notes en temps réel\n• L\'équipe d\'administration complète\n• Les règles complètes du serveur\n• La boutique et les tirages\n• Les événements et activités\n\nRejoignez-nous pour obtenir toutes les informations et le support !'
        },
        'fondateurs': {
            keywords: ['fondateurs', 'fondateur', 'créateurs', 'créateur', 'qui a créé', 'équipe', 'staff', 'admin'],
            priority: 5,
            response: 'Les fondateurs de Marseille WL sont :\n• Baki ❄ - Fondateur\n• LeD13 - Fondateur\n• -𝕯𝖔𝖓𝖔 :c - Co-Fondateur\n\nVous pouvez voir toute l\'équipe complète (Responsables, Administrateurs, Gérants, Modérateurs, Supports) sur la page d\'accueil du site.'
        },
        'connexion': {
            keywords: ['connexion', 'connecter', 'je n\'arrive pas', 'problème connexion', 'ne se connecte pas', 'erreur connexion', 'bug connexion', 'crash', 'freeze'],
            priority: 8,
            response: 'Si vous avez des problèmes de connexion :\n\n1️⃣ Vérifiez que FiveM est à jour (dernière version)\n2️⃣ Assurez-vous d\'avoir rejoint le Discord et obtenu le bon lien de connexion\n3️⃣ Vérifiez votre connexion internet (testez avec d\'autres serveurs)\n4️⃣ Redémarrez FiveM complètement\n5️⃣ Vérifiez que vous êtes whitelisté (serveur privé)\n6️⃣ Videz le cache FiveM si nécessaire\n7️⃣ Contactez le support sur Discord avec votre problème détaillé\n\n💡 Astuce : Attendez que la map se charge complètement avant de bouger.'
        },
        'map': {
            keywords: ['map', 'carte', 'charger', 'chargement', 'mapping', 'mappings', 'map ne charge pas', 'map bug', 'ressources', 'jeu charge pas', 'jeu ne charge pas', 'mon jeu charge pas', 'le jeu charge pas', 'charge pas', 'ne charge pas', 'extended budget', 'budget'],
            priority: 9,
            response: 'Si votre jeu ne charge pas ou que les mappings ne s\'affichent pas :\n\n⚠️ SOLUTION PRINCIPALE :\n1️⃣ Augmentez l\'Extended Budget dans les paramètres FiveM\n2️⃣ Allez dans Settings > Graphics > Extended Budget\n3️⃣ Augmentez la valeur jusqu\'à voir les mappings apparaître\n4️⃣ Les mappings nécessitent un budget étendu pour se charger correctement\n\n📋 Autres solutions :\n• Laissez FiveM charger complètement (2-5 minutes)\n• Ne fermez pas FiveM pendant le chargement\n• Ne bougez pas tant que la map n\'est pas chargée\n• Redémarrez FiveM si nécessaire\n• Les mappings sont téléchargés automatiquement\n\n💡 L\'Extended Budget est souvent la solution pour les problèmes de chargement de mappings !'
        },
        'micro': {
            keywords: ['micro', 'microphone', 'micro ne marche pas', 'activer micro', 'microphone activé', 'pas de son', 'audio', 'voix'],
            priority: 7,
            response: 'Pour activer votre micro :\n\n1️⃣ Vérifiez que votre micro est branché et fonctionne (testez dans Windows)\n2️⃣ Dans FiveM, allez dans les paramètres (F8) puis Settings > Audio\n3️⃣ Sélectionnez votre micro comme périphérique d\'entrée\n4️⃣ Testez votre micro dans les paramètres FiveM\n5️⃣ Vérifiez que le volume du micro n\'est pas à zéro\n6️⃣ Redémarrez FiveM si nécessaire\n\n⚠️ Un micro fonctionnel est OBLIGATOIRE pour jouer sur Marseille WL. Sans micro, vous ne pourrez pas jouer.'
        },
        'règlement': {
            keywords: ['règlement', 'règle', 'règles', 'légal', 'illégal', 'interdit', 'autorisé', 'sanction', 'ban'],
            priority: 6,
            response: 'Le règlement complet est disponible sur le site :\n\n📋 Page "Légal" :\n• Règles générales\n• Activités légales\n• Métiers disponibles\n• Sanctions\n\n📋 Page "Illégal" :\n• Activités illégales autorisées\n• Règles spécifiques (RDM, VDM)\n• Roleplay requis\n• Escalade des situations\n\nConsultez ces pages pour connaître toutes les règles du serveur. Le non-respect peut entraîner des sanctions.'
        },
        'boutique': {
            keywords: ['boutique', 'acheter', 'pack', 'prix', 'tirage', 'véhicule', 'payer', 'achat', 'shop'],
            priority: 8,
            response: 'Notre boutique fonctionne avec un système de TIRAGE aléatoire :\n\n🚗 Tirages Véhicules :\n• Tirage 35€ : véhicule aléatoire\n• Tirage 50€ : véhicule aléatoire premium\n• Tirage 70€ : véhicule aléatoire elite\n• Véhicule spécifique : +10€ selon le pack\n\n🛥️ Pack Bateau :\n• Pack 65€ : bateaux et jet ski uniquement\n\n🎁 Bonus Fidélité : Au 5ᵉ tirage, le 6ᵉ est offert automatiquement !\n\n💳 Paiement : PayPal en Ami ou Revolut uniquement\n⚠️ Les tirages sont aléatoires et non contestables\n\nConsultez la page Boutique pour le règlement complet !'
        },
        'tirage': {
            keywords: ['tirage', 'comment ça marche', 'système tirage', 'véhicule unique', 'aléatoire', 'random', 'doublon'],
            priority: 8,
            response: 'Le système de tirage fonctionne ainsi :\n\n🎲 Vous achetez un pack de tirage :\n   • 35€, 50€, 70€ pour voitures\n   • 65€ pour bateaux et jet ski\n\n🎲 Le tirage est ALÉATOIRE - vous recevez un véhicule au hasard dans la catégorie\n\n🎲 Si vous voulez un véhicule spécifique, ajoutez 10€ au prix du pack\n\n🎲 En cas de doublon, ouvrez un ticket sur Discord pour obtenir un nouveau tirage\n\n🎁 Bonus Fidélité : Au 5ᵉ tirage, le 6ᵉ est offert automatiquement\n\n⚠️ Important :\n• Les résultats sont aléatoires et non contestables\n• Tout achat est personnel et non transférable\n• Toute tentative de transfert = ban permanent'
        },
        'paiement': {
            keywords: ['paiement', 'payer', 'paypal', 'revolut', 'comment payer', 'moyen paiement', 'remboursement'],
            priority: 7,
            response: 'Informations sur les paiements :\n\n💳 Moyens de paiement acceptés :\n• PayPal en Ami (entre amis)\n• Revolut\n\n❌ Autres moyens non acceptés\n\n⚠️ Important :\n• Tout paiement est DÉFINITIF - aucun remboursement\n• En cas de problème technique, ouvrez un ticket avec votre preuve de paiement\n• Toute tentative de fraude (chargeback) = ban définitif\n\n📝 Pour acheter, contactez l\'équipe boutique sur le Discord.'
        },
        'salut': {
            keywords: ['salut', 'bonjour', 'bonsoir', 'hello', 'hi', 'hey', 'coucou', 'bon matin', 'bonne soirée'],
            priority: 1,
            response: 'Bonjour ! 👋\n\nJe suis l\'assistant IA de Marseille WL. Je peux vous aider avec :\n• Comment rejoindre le serveur\n• Le système de tirage de la boutique\n• Les règles du serveur\n• Les problèmes techniques\n• Et bien plus !\n\nComment puis-je vous aider ?'
        },
        'aide': {
            keywords: ['aide', 'help', 'assistance', 'support', 'que puis', 'que peux', 'tu peux', 'tu sais'],
            priority: 2,
            response: 'Je peux vous aider avec :\n\n✅ Comment rejoindre le serveur (Whitelist)\n✅ Problèmes de connexion et techniques\n✅ Configuration du micro et audio\n✅ Chargement de la map et mappings\n✅ Informations sur le Discord\n✅ Règlement du serveur (légal/illégal)\n✅ Système de tirage de la boutique\n✅ Informations sur les packs et prix\n✅ Processus de candidature Whitelist\n✅ Paiements et boutique\n✅ Équipe et fondateurs\n\nPosez-moi votre question et je vous aiderai ! 😊'
        },
        'whitelist': {
            keywords: ['whitelist', 'liste blanche', 'candidature', 'postuler', 'comment être accepté', 'accepté', 'refusé', 'validation'],
            priority: 9,
            response: 'Marseille WL est un serveur Whitelist (privé).\n\n📝 Pour rejoindre :\n1. Rejoignez le Discord officiel\n2. Remplissez le formulaire de candidature\n3. Attendez la validation (24-48h)\n4. Une fois accepté, vous recevrez le lien de connexion\n\n⚠️ Important :\n• L\'accès n\'est pas libre\n• Une candidature est obligatoire\n• Cela garantit la qualité du roleplay\n• Le serveur n\'est pas visible publiquement sur FiveM\n\n💡 Conseil : Remplissez bien votre candidature pour maximiser vos chances !'
        },
        'patch': {
            keywords: ['patch', 'patchnote', 'patch note', 'mise à jour', 'update', 'nouveauté', 'changement', 'modification'],
            priority: 6,
            response: 'Les patch notes sont disponibles sur la page "Patch Notes" du site !\n\n📋 Vous y trouverez :\n• Les dernières mises à jour\n• Les nouvelles fonctionnalités\n• Les corrections de bugs\n• Les changements légal/illégal\n• Les nouveaux mappings\n• Les améliorations de scripts\n\nConsultez régulièrement les patch notes pour rester informé !'
        },
        'métier': {
            keywords: ['métier', 'job', 'travail', 'emploi', 'profession', 'métiers disponibles', 'comment travailler'],
            priority: 5,
            response: 'Les métiers disponibles sur Marseille WL :\n\n👮 Métiers Légaux :\n• Policier\n• Médecin\n• Avocat\n• Journaliste\n• Commerçant\n• Chauffeur\n• Agent Immobilier (nouveau !)\n• Et bien plus...\n\n📋 Chaque métier a une fin de service.\n\n💡 Pour plus d\'infos, consultez la page "Légal" ou demandez sur le Discord !'
        },
        'équipe': {
            keywords: ['équipe', 'staff', 'admin', 'modérateur', 'modo', 'responsable', 'gérant'],
            priority: 4,
            response: 'L\'équipe Marseille WL comprend :\n\n👑 Fondateurs : Baki ❄, LeD13\n👑 Co-Fondateur : -𝕯𝖔𝖓𝖔 :c\n👔 Responsables\n⚙️ Administrateurs : Shoto 天, Azaa ツ\n🏢 Gérants : G・Lazar Gualo, G・Kemil, G・Jaaaiy\n🛡️ Modérateurs\n💬 Supports\n\nVoir toute l\'équipe complète sur la page d\'accueil !'
        },
        'problème': {
            keywords: ['problème', 'bug', 'erreur', 'ça marche pas', 'ne fonctionne pas', 'aide problème'],
            priority: 3,
            response: 'Si vous rencontrez un problème :\n\n1️⃣ Vérifiez d\'abord les solutions de base (redémarrer, vérifier connexion)\n2️⃣ Consultez les patch notes pour voir si c\'est un bug connu\n3️⃣ Ouvrez un ticket sur le Discord avec :\n   • Description détaillée du problème\n   • Captures d\'écran si possible\n   • Votre nom d\'utilisateur\n\n💡 L\'équipe support vous aidera rapidement !'
        }
    };

    // Analyse sémantique avancée
    function analyzeSemantic(message) {
        const lowerMessage = message.toLowerCase().trim();
        const words = lowerMessage.split(/\s+/).filter(w => w.length > 2);
        
        // Détection d'intentions améliorée
        const intentions = {
            question: /^(comment|pourquoi|quand|où|qui|quoi|combien|est-ce|peux|peut|sais|savez|tu es|tu vas|ça va)/i.test(message),
            problem: /(problème|bug|erreur|marche pas|fonctionne pas|ne marche|ne fonctionne|crash|freeze|bloque|charge pas|ne charge pas|charge pas|mappings|mapping)/i.test(message),
            request: /(je veux|j'aimerais|je souhaite|donne|donne-moi|peux-tu|peut-on|comment faire|aide)/i.test(message),
            greeting: /^(salut|bonjour|bonsoir|hello|hi|hey|coucou|bon matin|bonne soirée)/i.test(message),
            thanks: /(merci|thanks|thank you|gracie)/i.test(message),
            conversation: /(comment tu va|comment vas-tu|ça va|tu es|tu fais|quoi de neuf|discuter|parler)/i.test(message)
        };
        
        // Analyse de sentiment
        const sentiment = {
            positive: /(super|génial|excellent|parfait|merci|cool|bien|ok|d'accord)/i.test(message),
            negative: /(pas|ne|jamais|rien|aucun|problème|bug|erreur|marche pas)/i.test(message),
            urgent: /(urgent|rapide|vite|immédiat|maintenant|tout de suite)/i.test(message)
        };
        
        // Extraction d'entités
        const entities = {
            discord: /discord/i.test(message),
            whitelist: /whitelist|liste blanche|candidature/i.test(message),
            boutique: /boutique|shop|acheter|tirage|pack|prix|payer/i.test(message),
            serveur: /serveur|server|fivem|jeu|game/i.test(message),
            technique: /connexion|connecter|map|micro|audio|bug|erreur|charge|chargement|mapping|mappings|budget|extended/i.test(message),
            règlement: /règle|règlement|interdit|autorisé|sanction|ban/i.test(message)
        };
        
        return { intentions, sentiment, entities, words };
    }

    // Calcul de similarité sémantique
    function semanticSimilarity(message1, message2) {
        const words1 = new Set(message1.toLowerCase().split(/\s+/).filter(w => w.length > 2));
        const words2 = new Set(message2.toLowerCase().split(/\s+/).filter(w => w.length > 2));
        
        const intersection = new Set([...words1].filter(x => words2.has(x)));
        const union = new Set([...words1, ...words2]);
        
        return intersection.size / union.size;
    }

    // Gestion des conversations générales et questions personnelles
    function handleGeneralConversation(userMessage, semantic) {
        const lowerMessage = userMessage.toLowerCase();
        const { intentions, sentiment } = semantic;
        
        // Questions sur l'état/comment ça va
        if (/(comment tu va|comment vas-tu|ça va|tu vas bien|comment allez-vous|comment ça va|tu es|tu es bien|tu es cool|tu es bien fait|tu es éclaté|tu es nul|tu es génial)/i.test(userMessage)) {
            const responses = [
                'Ça va très bien, merci ! 😊 Je suis là pour vous aider avec tout ce qui concerne Marseille WL. Et vous, comment allez-vous ?',
                'Je vais super bien ! 👋 Prêt à répondre à toutes vos questions sur le serveur. Et de votre côté ?',
                'Tout va bien de mon côté ! 😄 Je suis là pour vous assister. Comment allez-vous aujourd\'hui ?',
                'Parfaitement bien ! ✨ Je suis content de discuter avec vous. Et vous, ça va ?'
            ];
            return responses[Math.floor(Math.random() * responses.length)];
        }
        
        // Questions sur l'IA elle-même
        if (/(qui es-tu|qui êtes-vous|qu'est-ce que tu es|tu es quoi|tu es une ia|tu es un bot|tu es intelligent|tu es bête|tu es nul|tu es bien|tu es éclaté)/i.test(userMessage)) {
            const responses = [
                'Je suis l\'assistant IA de Marseille WL ! 🤖 Je suis là pour vous aider avec toutes vos questions sur le serveur : comment rejoindre, la boutique, les règles, les problèmes techniques, etc. Je fais de mon mieux pour être utile ! 😊',
                'Je suis l\'assistant intelligent de Marseille WL ! 💡 Mon rôle est de vous aider et de répondre à vos questions sur le serveur. N\'hésitez pas à me poser n\'importe quelle question !',
                'Je suis l\'IA de Marseille WL ! 🎯 Je suis programmée pour vous aider avec tout ce qui concerne le serveur. Je peux discuter avec vous et répondre à vos questions !'
            ];
            return responses[Math.floor(Math.random() * responses.length)];
        }
        
        // Compliments/évaluations
        if (/(tu es bien|tu es cool|tu es génial|tu es super|tu es excellent|bravo|bien joué|chapeau|tu es éclaté)/i.test(userMessage)) {
            const responses = [
                'Merci beaucoup ! 😊 Ça me fait plaisir ! Je fais de mon mieux pour vous aider. Avez-vous d\'autres questions sur Marseille WL ?',
                'C\'est gentil, merci ! 😄 Je suis content que vous soyez satisfait. N\'hésitez pas si vous avez besoin d\'autre chose !',
                'Merci ! ✨ Ça me motive à continuer à bien vous aider. Que puis-je faire d\'autre pour vous ?'
            ];
            return responses[Math.floor(Math.random() * responses.length)];
        }
        
        // Critiques/négatives
        if (/(tu es nul|tu es bête|tu es con|tu es débile|tu es inutile|tu comprends rien|tu sais rien)/i.test(userMessage)) {
            const responses = [
                'Je comprends votre frustration. 😔 Pouvez-vous me dire ce qui ne va pas ? Je vais faire de mon mieux pour mieux vous aider.',
                'Je suis désolé si je n\'ai pas répondu correctement. 🤔 Pouvez-vous reformuler votre question ? Je vais essayer de mieux comprendre.',
                'Je vois que je n\'ai pas été à la hauteur. 😕 Pouvez-vous me donner plus de détails sur ce que vous cherchez ? Je vais faire mieux !'
            ];
            return responses[Math.floor(Math.random() * responses.length)];
        }
        
        // Questions "quoi de neuf" / "tu fais quoi"
        if (/(quoi de neuf|tu fais quoi|qu'est-ce que tu fais|tu fais|tu travaille|tu bosses)/i.test(userMessage)) {
            const responses = [
                'Je suis là pour vous aider avec Marseille WL ! 😊 Je peux vous parler du serveur, de la boutique, des règles, ou simplement discuter. Que souhaitez-vous savoir ?',
                'Je passe mon temps à aider les joueurs comme vous ! 💬 Je peux répondre à vos questions sur le serveur ou simplement discuter. Qu\'est-ce qui vous intéresse ?',
                'Je suis disponible pour vous ! ✨ Je peux vous aider avec tout ce qui concerne Marseille WL. De quoi voulez-vous parler ?'
            ];
            return responses[Math.floor(Math.random() * responses.length)];
        }
        
        // Réponses courtes/affirmatives
        if (/(oui|ouais|ok|d'accord|okay|bien sûr|évidemment|bien|super|génial|cool|parfait)/i.test(userMessage) && userMessage.length < 20) {
            const responses = [
                'Parfait ! 😊 Comment puis-je vous aider ?',
                'Super ! ✨ Que souhaitez-vous savoir ?',
                'D\'accord ! 💡 Quelle est votre question ?',
                'Excellent ! 😄 Que puis-je faire pour vous ?'
            ];
            return responses[Math.floor(Math.random() * responses.length)];
        }
        
        // Questions "pourquoi"
        if (intentions.question && /pourquoi/i.test(userMessage)) {
            // Si c'est une question "pourquoi" générale sans contexte technique
            if (!entities.technique && !entities.boutique && !entities.whitelist && !entities.discord) {
                const responses = [
                    'C\'est une bonne question ! 🤔 Pouvez-vous être plus précis ? Je peux vous expliquer beaucoup de choses sur Marseille WL.',
                    'Je serais ravi de vous expliquer ! 💡 De quoi parlez-vous exactement ?',
                    'Bonne question ! 😊 Pourriez-vous me donner plus de contexte ? Je pourrai mieux vous répondre.'
                ];
                return responses[Math.floor(Math.random() * responses.length)];
            }
        }
        
        // Détection spéciale pour problèmes de chargement
        if (/(mon jeu charge pas|le jeu charge pas|jeu ne charge pas|charge pas|ne charge pas|mapping|mappings|budget|extended)/i.test(userMessage)) {
            return null; // Laisser la base de connaissances gérer avec priorité
        }
        
        // Conversation libre / pas de sujet spécifique
        if (userMessage.length < 30 && !entities.discord && !entities.boutique && !entities.whitelist && !entities.technique && !entities.règlement) {
            const responses = [
                'Je suis là pour discuter ! 😊 De quoi voulez-vous parler ? Je peux vous parler de Marseille WL ou simplement discuter.',
                'Je vous écoute ! 💬 Que souhaitez-vous savoir ou discuter ?',
                'Je suis tout ouïe ! 👂 Parlez-moi de ce qui vous intéresse. Je peux vous aider avec Marseille WL ou simplement discuter !'
            ];
            return responses[Math.floor(Math.random() * responses.length)];
        }
        
        return null;
    }

    // Génération de réponse intelligente
    function generateIntelligentResponse(userMessage, semantic) {
        const { intentions, sentiment, entities, words } = semantic;
        const lowerMessage = userMessage.toLowerCase();
        
        // Gestion des salutations
        if (intentions.greeting) {
            const greetings = [
                'Bonjour ! 👋 Comment puis-je vous aider aujourd\'hui ?',
                'Salut ! 😊 Que puis-je faire pour vous ?',
                'Hello ! 👋 Je suis là pour vous aider !',
                'Salut ! 😄 Ravi de vous rencontrer ! Comment puis-je vous aider ?'
            ];
            return greetings[Math.floor(Math.random() * greetings.length)];
        }
        
        // Gestion des remerciements
        if (intentions.thanks) {
            const thanksResponses = [
                'De rien ! 😊 N\'hésitez pas si vous avez d\'autres questions !',
                'Je vous en prie ! ✨ C\'était un plaisir de vous aider !',
                'Avec plaisir ! 😄 Revenez quand vous voulez si vous avez besoin d\'aide !',
                'Pas de souci ! 💫 Content d\'avoir pu vous aider !'
            ];
            return thanksResponses[Math.floor(Math.random() * thanksResponses.length)];
        }
        
        // Gestion des conversations générales AVANT la recherche technique
        const generalResponse = handleGeneralConversation(userMessage, semantic);
        if (generalResponse) {
            conversationHistory.push({
                user: userMessage,
                bot: generalResponse,
                topic: 'conversation',
                timestamp: Date.now()
            });
            if (conversationHistory.length > 10) conversationHistory.shift();
            return generalResponse;
        }
        
        // Analyse contextuelle basée sur l'historique
        if (conversationHistory.length > 0) {
            const lastTopic = conversationHistory[conversationHistory.length - 1].topic;
            if (lastTopic && !intentions.question) {
                // Continuer sur le même sujet
                conversationContext.currentTopic = lastTopic;
            }
        }
        
        // Détection intelligente du sujet principal
        let bestMatch = null;
        let bestScore = 0;
        const scores = {};
        
        for (const [key, data] of Object.entries(knowledgeBase)) {
            let score = 0;
            
            // Score basé sur les entités détectées
            if (entities.discord && key === 'discord') score += 50;
            if (entities.whitelist && (key === 'whitelist' || key === 'rejoindre')) score += 50;
            if (entities.boutique && (key === 'boutique' || key === 'tirage' || key === 'paiement')) score += 50;
            if (entities.technique && (key === 'connexion' || key === 'map' || key === 'micro')) {
                score += 50;
                // Bonus spécial pour les problèmes de chargement
                if (/(charge pas|ne charge pas|mon jeu|le jeu|jeu charge|mapping|budget)/i.test(userMessage) && key === 'map') {
                    score += 30;
                }
            }
            if (entities.règlement && key === 'règlement') score += 50;
            
            // Score basé sur la similarité sémantique avec les mots-clés
            for (const keyword of data.keywords) {
                const similarity = semanticSimilarity(userMessage, keyword);
                score += similarity * (data.priority || 5) * 10;
                
                // Recherche par mots individuels
                const keywordWords = keyword.toLowerCase().split(/\s+/);
                for (const kw of keywordWords) {
                    if (words.includes(kw) && kw.length > 2) {
                        score += (data.priority || 5) * 3;
                    }
                }
            }
            
            // Bonus pour les intentions
            if (intentions.problem && (key === 'connexion' || key === 'map' || key === 'micro' || key === 'problème')) {
                score += 30;
                // Bonus majeur pour les problèmes de chargement
                if (/(charge pas|ne charge pas|mon jeu|le jeu|jeu charge|mapping|budget|extended)/i.test(userMessage) && key === 'map') {
                    score += 50;
                }
            }
            if (intentions.request && key === 'aide') {
                score += 20;
            }
            
            scores[key] = score;
            if (score > bestScore) {
                bestScore = score;
                bestMatch = key;
            }
        }
        
        // Si on a une bonne correspondance
        if (bestMatch && bestScore > 15) {
            let response = knowledgeBase[bestMatch].response;
            
            // Personnalisation selon le contexte
            if (sentiment.urgent) {
                response = '⚡ ' + response.replace(/^/, '');
            }
            if (sentiment.negative && intentions.problem) {
                response = 'Je comprends votre problème. ' + response;
            }
            
            // Sauvegarder le contexte
            conversationContext.currentTopic = bestMatch;
            conversationHistory.push({
                user: userMessage,
                bot: response,
                topic: bestMatch,
                timestamp: Date.now()
            });
            
            // Limiter l'historique à 10 messages
            if (conversationHistory.length > 10) {
                conversationHistory.shift();
            }
            
            return response;
        }
        
        // Réponse intelligente par défaut avec inférence et personnalité
        let defaultResponse = '';
        
        // Essayer de deviner l'intention avec une réponse plus naturelle
        if (intentions.question) {
            const questionResponses = [
                'Je comprends que vous avez une question. ',
                'Bonne question ! ',
                'Je vois que vous vous interrogez. '
            ];
            defaultResponse = questionResponses[Math.floor(Math.random() * questionResponses.length)];
        } else if (intentions.problem) {
            defaultResponse = 'Je vois que vous rencontrez un problème. ';
        } else if (intentions.request) {
            defaultResponse = 'Je peux vous aider avec cela. ';
        } else {
            // Si c'est juste une phrase de conversation
            defaultResponse = 'Je comprends. ';
        }
        
        defaultResponse += 'Pouvez-vous reformuler ou être plus précis ? 😊\n\n';
        defaultResponse += '💡 Voici ce sur quoi je peux vous aider :\n';
        defaultResponse += '• Rejoindre le serveur (Whitelist, Discord, candidature)\n';
        defaultResponse += '• Système de tirage et boutique (packs, prix, paiements)\n';
        defaultResponse += '• Règlement du serveur (légal, illégal)\n';
        defaultResponse += '• Problèmes techniques (connexion, map, micro)\n';
        defaultResponse += '• Équipe et fondateurs\n';
        defaultResponse += '• Patch notes et mises à jour\n';
        defaultResponse += '• Ou simplement discuter ! 💬\n\n';
        defaultResponse += 'N\'hésitez pas à être plus spécifique ou à me poser n\'importe quelle question ! 😄';
        
        // Sauvegarder même les réponses par défaut
        conversationHistory.push({
            user: userMessage,
            bot: defaultResponse,
            topic: 'general',
            timestamp: Date.now()
        });
        if (conversationHistory.length > 10) conversationHistory.shift();
        
        return defaultResponse;
    }

    // Fonction principale pour trouver la réponse
    function findResponse(userMessage) {
        // Analyse sémantique
        const semantic = analyzeSemantic(userMessage);
        
        // Génération de réponse intelligente
        return generateIntelligentResponse(userMessage, semantic);
    }

    // Fonction pour formater le texte (retours à la ligne, etc.)
    function formatMessage(text) {
        // Remplacer les \n par des <br>
        return text.split('\n').map(line => {
            if (line.trim() === '') return '<br>';
            return line;
        }).join('<br>');
    }

    // Fonction pour ajouter un message
    function addMessage(text, isUser = false) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${isUser ? 'user-message' : 'bot-message'}`;
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        
        const p = document.createElement('p');
        p.innerHTML = formatMessage(text);
        
        contentDiv.appendChild(p);
        messageDiv.appendChild(contentDiv);
        chatMessages.appendChild(messageDiv);
        
        // Scroll vers le bas avec animation
        setTimeout(() => {
            chatMessages.scrollTo({
                top: chatMessages.scrollHeight,
                behavior: 'smooth'
            });
        }, 100);
    }

    // Fonction pour afficher l'indicateur de frappe
    function showTypingIndicator() {
        const typingDiv = document.createElement('div');
        typingDiv.className = 'message bot-message';
        typingDiv.id = 'typing-indicator';
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        contentDiv.innerHTML = '<p>L\'IA réfléchit...</p>';
        
        typingDiv.appendChild(contentDiv);
        chatMessages.appendChild(typingDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // Fonction pour masquer l'indicateur de frappe
    function hideTypingIndicator() {
        const indicator = document.getElementById('typing-indicator');
        if (indicator) {
            indicator.remove();
        }
    }

    // Envoyer un message
    function sendMessage() {
        const message = chatInput.value.trim();
        if (message === '') return;
        
        // Ajouter le message de l'utilisateur
        addMessage(message, true);
        chatInput.value = '';
        
        // Afficher l'indicateur de frappe
        showTypingIndicator();
        
        // Simuler un délai de réflexion de l'IA (plus réaliste)
        const thinkingTime = Math.min(800 + Math.random() * 700, 1500);
        
        setTimeout(() => {
            hideTypingIndicator();
            
            // Générer la réponse intelligente
            const response = findResponse(message);
            
            // Afficher la réponse avec un léger délai pour l'effet de frappe
            setTimeout(() => {
                addMessage(response, false);
            }, 200);
        }, thinkingTime);
    }

    chatSend.addEventListener('click', sendMessage);
    chatInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });

    // Navigation par défaut vers l'accueil
    document.getElementById('accueil').classList.add('active');
});

