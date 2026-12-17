// i18n.js - English and French support for every page of the system.
// Load this file BEFORE app.js on every page.

const LANG = (() => {
  const saved = localStorage.getItem('lang');
  if (saved === 'fr' || saved === 'en') return saved;
  return (navigator.language || 'en').toLowerCase().startsWith('fr') ? 'fr' : 'en';
})();
document.documentElement.lang = LANG;

// English text -> French text (exact match)
const FR = {
  // ----- Login and registration pages -----
  'Sign in - SNE Outage Management': 'Connexion - SNE Gestion des pannes',
  'Create an account - SNE Outage Management': 'Créer un compte - SNE Gestion des pannes',
  'Outage Management': 'Gestion des pannes',
  'SNE Outage Management': 'SNE Gestion des pannes',
  'Electricity outage and maintenance management': 'Gestion des pannes et de la maintenance électrique',
  'Report power cuts, follow repairs, and keep a clear record of every intervention.': 'Signalez les coupures de courant, suivez les réparations et gardez une trace claire de chaque intervention.',
  'Report an outage in a few clicks': 'Signalez une panne en quelques clics',
  'Follow the status of every repair': "Suivez l'état de chaque réparation",
  'Technicians record each intervention': 'Les techniciens enregistrent chaque intervention',
  'Administrators coordinate the whole process': "Les administrateurs coordonnent l'ensemble du processus",
  'Welcome back': 'Bon retour',
  'Sign in to your account to continue': 'Connectez-vous à votre compte pour continuer',
  'Email address': 'Adresse e-mail',
  'Password': 'Mot de passe',
  'Enter your password': 'Saisissez votre mot de passe',
  'Show password': 'Afficher le mot de passe',
  'Hide password': 'Masquer le mot de passe',
  'Sign in': 'Se connecter',
  'Signing in...': 'Connexion...',
  'New citizen?': 'Nouveau citoyen ?',
  'Create an account': 'Créer un compte',
  '© 2026 SNE Outage Management System': '© 2026 Système de gestion des pannes SNE',
  'Academic prototype for a final-year project. Not an official SNE service.': "Prototype académique d'un projet de fin d'études. Ce n'est pas un service officiel de la SNE.",
  'Join the citizen portal': 'Rejoignez le portail citoyen',
  'Create a free account to report outages in your area and follow their repair.': 'Créez un compte gratuit pour signaler les pannes dans votre quartier et suivre leur réparation.',
  'See the history of your reports': "Consultez l'historique de vos signalements",
  'Create your account': 'Créez votre compte',
  'Citizen registration': 'Inscription des citoyens',
  'Full name': 'Nom complet',
  'Phone (optional)': 'Téléphone (facultatif)',
  'Password (at least 6 characters)': 'Mot de passe (6 caractères minimum)',
  'Confirm password': 'Confirmer le mot de passe',
  'Create account': 'Créer le compte',
  'Creating account...': 'Création du compte...',
  'Already registered?': 'Déjà inscrit ?',
  'The passwords do not match': 'Les mots de passe ne correspondent pas',
  'Account created. Redirecting to sign in...': 'Compte créé. Redirection vers la connexion...',
  'Cannot reach the server. Is the backend running?': 'Impossible de joindre le serveur. Le backend est-il démarré ?',
  'Cannot reach the server': 'Impossible de joindre le serveur',
  'Language': 'Langue',

  // ----- Shared by the dashboards -----
  'Citizen': 'Citoyen',
  'Technician': 'Technicien',
  'Administrator': 'Administrateur',
  'Change password': 'Changer le mot de passe',
  'Logout': 'Déconnexion',
  'Overview': 'Aperçu',
  'Report an outage': 'Signaler une panne',
  'My reports': 'Mes signalements',
  'Active assignments': 'Affectations en cours',
  'Completed work': 'Travaux terminés',
  'Outage reports': 'Signalements de pannes',
  'User management': 'Gestion des utilisateurs',
  'Enter your current password, then choose a new one.': 'Saisissez votre mot de passe actuel, puis choisissez-en un nouveau.',
  'Current password': 'Mot de passe actuel',
  'New password (at least 6 characters)': 'Nouveau mot de passe (6 caractères minimum)',
  'Confirm new password': 'Confirmer le nouveau mot de passe',
  'Cancel': 'Annuler',
  'Save': 'Enregistrer',
  'Close': 'Fermer',
  'The new passwords do not match': 'Les nouveaux mots de passe ne correspondent pas',
  'Password changed': 'Mot de passe modifié',
  '© 2026 SNE Outage Management System. Final year project.': "© 2026 Système de gestion des pannes SNE. Projet de fin d'études.",
  'Reported': 'Signalée',
  'Assigned': 'Affectée',
  'In progress': 'En cours',
  'Resolved': 'Résolue',
  'Ref': 'Réf.',
  'District': 'Quartier',
  'Details': 'Détails',
  'Status': 'Statut',
  'Reporter': 'Signalé par',
  'Loading...': 'Chargement...',

  // ----- Citizen portal -----
  'Citizen Portal - SNE Outage Management': 'Portail citoyen - SNE Gestion des pannes',
  'Citizen Portal': 'Portail citoyen',
  'Total reports': 'Total des signalements',
  'Awaiting repair': 'En attente de réparation',
  'Tell us where the power is out. A technician will be assigned as soon as possible.': "Indiquez où le courant est coupé. Un technicien sera affecté dès que possible.",
  'Select a district': 'Sélectionnez un quartier',
  'Street or landmark': 'Rue ou point de repère',
  'e.g. Behind Chagoua market': 'p. ex. Derrière le marché de Chagoua',
  'What is happening?': 'Que se passe-t-il ?',
  'Describe the problem (at least 10 characters)': 'Décrivez le problème (10 caractères minimum)',
  'Submit report': 'Envoyer le signalement',
  'Follow the status of the outages you reported.': "Suivez l'état des pannes que vous avez signalées.",
  'You have not reported any outage yet.': "Vous n'avez encore signalé aucune panne.",
  'Could not load your reports': 'Impossible de charger vos signalements',
  'Could not load the districts': 'Impossible de charger les quartiers',
  'Arrondissement': 'Arrondissement',
  'Neighborhood': 'Quartier',
  'Select an arrondissement': 'Sélectionnez un arrondissement',
  'Select a neighborhood': 'Sélectionnez un quartier',
  'Zone': 'Zone',
  'City centre': 'Centre-ville',
  'Outskirts': 'Périphérie',
  'City centre and outskirts': 'Centre-ville et périphérie',
  'Open in Google Maps': 'Ouvrir dans Google Maps',

  // ----- Technician portal -----
  'Technician Portal - SNE Outage Management': 'Portail technicien - SNE Gestion des pannes',
  'Technician Portal': 'Portail technicien',
  'Active jobs': 'Missions en cours',
  'Not started': 'Non démarrées',
  'Completed': 'Terminées',
  'My active assignments': 'Mes affectations en cours',
  'Outages assigned to you. Click Update to record your progress.': 'Pannes qui vous sont affectées. Cliquez sur Mettre à jour pour enregistrer votre progression.',
  'Outages you have resolved.': 'Pannes que vous avez résolues.',
  'Update': 'Mettre à jour',
  'Update repair status': "Mettre à jour l'état de la réparation",
  'New status': 'Nouvel état',
  'Maintenance notes': 'Notes de maintenance',
  'What did you find or do? (at least 5 characters)': "Qu'avez-vous constaté ou fait ? (5 caractères minimum)",
  'Save update': 'Enregistrer la mise à jour',
  'No active assignments. You are all caught up.': 'Aucune affectation en cours. Vous êtes à jour.',
  'No completed work yet.': "Aucun travail terminé pour l'instant.",
  'Could not load your assignments': 'Impossible de charger vos affectations',
  'No phone': 'Pas de téléphone',
  'Status updated': 'État mis à jour',
  'Mark this outage as resolved? This cannot be undone.': 'Marquer cette panne comme résolue ? Cette action est irréversible.',

  // ----- Administrator dashboard -----
  'Administrator - SNE Outage Management': 'Administrateur - SNE Gestion des pannes',
  'Administrator Dashboard': "Tableau de bord de l'administrateur",
  'Unassigned': 'Non affectées',
  'Assigned or in progress': 'Affectées ou en cours',
  'Outages by status': 'Pannes par état',
  'Outages by district': 'Pannes par quartier',
  'Outages per month': 'Pannes par mois',
  'Outages': 'Pannes',
  'Assign technicians and follow every repair.': 'Affectez des techniciens et suivez chaque réparation.',
  'All statuses': 'Tous les états',
  'Search by district, address, reporter, technician...': 'Rechercher par quartier, adresse, déclarant, technicien...',
  'Assign': 'Affecter',
  'Reassign': 'Réaffecter',
  'History': 'Historique',
  'Not assigned': 'Non affecté',
  'No reports match your filters.': 'Aucun signalement ne correspond à vos filtres.',
  'Could not load the reports': 'Impossible de charger les signalements',
  'Change roles of existing users.': 'Modifiez les rôles des utilisateurs existants.',
  'Name': 'Nom',
  'Email': 'E-mail',
  'Phone': 'Téléphone',
  'Role': 'Rôle',
  '(you)': '(vous)',
  'citizen': 'citoyen',
  'technician': 'technicien',
  'admin': 'administrateur',
  'Use this to add technicians and other administrators.': "Utilisez ce formulaire pour ajouter des techniciens et d'autres administrateurs.",
  'Assign a technician': 'Affecter un technicien',
  'Maintenance history': 'Historique de maintenance',
  'Could not load the history.': "Impossible de charger l'historique.",
  'No maintenance records yet.': "Aucun enregistrement de maintenance pour l'instant.",
  'Could not load the users': 'Impossible de charger les utilisateurs',
  'Technician assigned': 'Technicien affecté',
  'Role updated': 'Rôle mis à jour',
  'Account created': 'Compte créé',
  'There are no technicians yet. Create one first.': "Il n'y a pas encore de technicien. Créez-en un d'abord.",

  // ----- Messages sent by the server -----
  'Invalid email or password': 'E-mail ou mot de passe incorrect',
  'email and password are required': "L'e-mail et le mot de passe sont obligatoires",
  'full_name, email and password are required': "Le nom complet, l'e-mail et le mot de passe sont obligatoires",
  'full_name, email, password and role are required': "Le nom complet, l'e-mail, le mot de passe et le rôle sont obligatoires",
  'Password must be at least 6 characters': 'Le mot de passe doit contenir au moins 6 caractères',
  'New password must be at least 6 characters': 'Le nouveau mot de passe doit contenir au moins 6 caractères',
  'current_password and new_password are required': 'Le mot de passe actuel et le nouveau mot de passe sont obligatoires',
  'Current password is incorrect': 'Le mot de passe actuel est incorrect',
  'Email already registered': 'Adresse e-mail déjà enregistrée',
  'User not found': 'Utilisateur introuvable',
  'No token provided': 'Aucun jeton fourni',
  'Invalid or expired token': 'Jeton invalide ou expiré',
  'Access denied for your role': 'Accès refusé pour votre rôle',
  'area_id and description are required': 'Le quartier et la description sont obligatoires',
  'Invalid area': 'Quartier invalide',
  'outage_id and technician_id are required': "La panne et le technicien sont obligatoires",
  'Outage not found': 'Panne introuvable',
  'This outage is already resolved': 'Cette panne est déjà résolue',
  'Invalid technician': 'Technicien invalide',
  'This outage is not assigned to you': 'Cette panne ne vous est pas affectée',
  'notes are required': 'Les notes sont obligatoires',
  "status must be 'in_progress' or 'resolved'": "L'état doit être « en cours » ou « résolue »",
  'Invalid role': 'Rôle invalide',
  'You cannot change your own role': 'Vous ne pouvez pas modifier votre propre rôle'
};

// Table headers and statistic labels that need a different translation
const FR_TH = { 'Reported': 'Signalé le', 'Assigned': 'Affectée le' };
const FR_LABEL = { 'Resolved': 'Résolues' };

// Messages that contain numbers or names
const PATTERNS = [
  [/^Outage reported\. Reference #(\d+)$/, 'Panne signalée. Référence n° $1'],
  [/^Outage #(\d+) - (.+)$/, 'Panne n° $1 - $2'],
  [/^Unexpected server response \((\d+)\)$/, 'Réponse inattendue du serveur ($1)']
];

// Translates a text (returns it unchanged in English or when unknown)
function t(text) {
  if (LANG !== 'fr' || typeof text !== 'string') return text;
  const key = text.replace(/\s+/g, ' ').trim();
  if (!key) return text;
  if (FR[key]) return FR[key];
  for (const [regex, result] of PATTERNS) {
    if (regex.test(key)) return key.replace(regex, result);
  }
  return text;
}

function translateTextNode(node) {
  const parent = node.parentElement;
  if (!parent || ['SCRIPT', 'STYLE', 'TEXTAREA', 'CANVAS'].includes(parent.tagName)) return;

  const original = node.nodeValue;
  const key = original.replace(/\s+/g, ' ').trim();
  if (!key) return;

  let out;
  if (parent.tagName === 'TH' && FR_TH[key]) out = FR_TH[key];
  else if (parent.classList.contains('label') && FR_LABEL[key]) out = FR_LABEL[key];
  else out = t(key);

  if (out !== key) {
    const lead = original.match(/^\s*/)[0];
    const trail = original.match(/\s*$/)[0];
    node.nodeValue = lead + out + trail;
  }
}

function translateAttributes(element) {
  ['placeholder', 'title', 'aria-label'].forEach(name => {
    if (element.hasAttribute && element.hasAttribute(name)) {
      const value = element.getAttribute(name);
      const out = t(value);
      if (out !== value) element.setAttribute(name, out);
    }
  });
}

function translateTree(root) {
  if (root.nodeType === 3) {
    translateTextNode(root);
    return;
  }
  if (root.nodeType !== 1) return;

  translateAttributes(root);
  root.querySelectorAll('[placeholder], [title], [aria-label]').forEach(translateAttributes);

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(translateTextNode);
}

// Language buttons (EN | FR)
function buildLanguageSwitch() {
  const style = document.createElement('style');
  style.textContent =
    '.lang-switch{display:inline-flex;border:1px solid rgba(100,116,139,.5);border-radius:8px;overflow:hidden}' +
    '.lang-switch button{all:unset;cursor:pointer;padding:6px 12px;font-size:13px;font-weight:600;opacity:.7}' +
    '.lang-switch button:hover{opacity:1}' +
    '.lang-switch button.active{background:#1d4ed8;color:#fff;opacity:1}' +
    '.lang-switch.floating{position:fixed;top:16px;right:16px;z-index:60;background:rgba(7,23,53,.75);color:#fff;border-color:rgba(255,255,255,.35)}' +
    '.topbar .lang-switch{margin-left:auto}';
  document.head.appendChild(style);

  const box = document.createElement('div');
  box.className = 'lang-switch';
  box.setAttribute('role', 'group');
  box.setAttribute('aria-label', 'Language');
  box.innerHTML =
    '<button type="button" data-lang="en">EN</button>' +
    '<button type="button" data-lang="fr">FR</button>';

  box.querySelectorAll('button').forEach(button => {
    if (button.dataset.lang === LANG) button.classList.add('active');
    button.addEventListener('click', () => {
      localStorage.setItem('lang', button.dataset.lang);
      location.reload();
    });
  });

  const topbar = document.querySelector('.topbar');
  if (topbar) {
    topbar.appendChild(box);
  } else {
    box.classList.add('floating');
    document.body.appendChild(box);
  }
}

buildLanguageSwitch();

if (LANG === 'fr') {
  document.title = t(document.title);
  translateTree(document.body);

  // Translate the content that the scripts add later (tables, messages, pop-ups)
  new MutationObserver(mutations => {
    for (const mutation of mutations) {
      if (mutation.type === 'childList') {
        mutation.addedNodes.forEach(node => translateTree(node));
      } else if (mutation.type === 'characterData') {
        translateTextNode(mutation.target);
      } else if (mutation.type === 'attributes') {
        translateAttributes(mutation.target);
      }
    }
  }).observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['placeholder', 'title', 'aria-label']
  });
}