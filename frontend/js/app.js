// ===== Configuration =====
const API_URL = 'http://127.0.0.1:8000/api/livres';
const ENTETES = {
  'Accept': 'application/json',
  'Content-Type': 'application/json',
};

// ===== Fonctions utilitaires (utilisées par toutes les pages) =====

// Évite d'injecter du HTML venant de la base dans la page (faille XSS)
function echapper(texte) {
  const div = document.createElement('div');
  div.textContent = texte;
  return div.innerHTML;
}

function afficherMessage(type, texte) {
  document.getElementById('messages').innerHTML = `
    <div class="alert alert-${type} alert-dismissible fade show" role="alert">
      ${echapper(texte)}
      <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    </div>`;
}

// ===== Page catalogue (index.html) =====

function afficherLivres(livres) {
  const corps = document.getElementById('livres-body');

  if (livres.length === 0) {
    corps.innerHTML = '<tr><td colspan="6" class="text-center text-muted">Aucun livre enregistré.</td></tr>';
    return;
  }

  corps.innerHTML = livres.map(livre => `
    <tr>
      <td>${livre.id}</td>
      <td>${echapper(livre.titre)}</td>
      <td>${echapper(livre.auteur)}</td>
      <td class="text-end">${Number(livre.prix).toFixed(2)}</td>
      <td class="text-end">${livre.quantite}</td>
      <td class="text-end">
        <button class="btn btn-sm btn-outline-primary" data-id="${livre.id}">Modifier</button>
        <button class="btn btn-sm btn-outline-danger" data-id="${livre.id}">Supprimer</button>
      </td>
    </tr>`).join('');
}

async function chargerLivres() {
  try {
    const reponse = await fetch(API_URL, { headers: ENTETES });
    if (!reponse.ok) {
      throw new Error('Erreur ' + reponse.status);
    }
    const resultat = await reponse.json();
    afficherLivres(resultat.data);
  } catch (erreur) {
    afficherMessage('danger', "Impossible de charger le catalogue. Vérifiez que l'API est lancée.");
    console.error(erreur);
  }
}

function initialiserCatalogue() {
  // Message de succès après un ajout (la page d'ajout nous redirige ici)
  const parametres = new URLSearchParams(window.location.search);
  if (parametres.get('message') === 'ajout') {
    afficherMessage('success', 'Livre ajouté avec succès.');
    history.replaceState(null, '', 'index.html'); // le message ne réapparaît pas au rechargement
  }

  chargerLivres();
}

// ===== Page d'ajout (ajouter.html) =====

const CHAMPS = ['titre', 'auteur', 'prix', 'quantite'];

function effacerErreurs() {
  CHAMPS.forEach(champ => {
    document.getElementById(champ).classList.remove('is-invalid');
    document.getElementById('erreur-' + champ).textContent = '';
  });
}

function afficherErreursChamps(erreurs) {
  Object.entries(erreurs).forEach(([champ, messages]) => {
    const input = document.getElementById(champ);
    if (input) {
      input.classList.add('is-invalid');
      document.getElementById('erreur-' + champ).textContent = messages[0];
    }
  });
}

// Renvoie true si le livre est créé, false si l'API refuse les données (422)
async function ajouterLivre(donnees) {
  const reponse = await fetch(API_URL, {
    method: 'POST',
    headers: ENTETES,
    body: JSON.stringify(donnees),
  });

  if (reponse.status === 422) {
    const corps = await reponse.json();
    afficherErreursChamps(corps.errors);
    afficherMessage('warning', 'Veuillez corriger les champs en erreur.');
    return false;
  }

  if (!reponse.ok) {
    throw new Error('Erreur ' + reponse.status);
  }

  return true;
}

function initialiserFormulaireAjout(formulaire) {
  formulaire.addEventListener('submit', async (evenement) => {
    evenement.preventDefault();
    effacerErreurs();

    const donnees = {
      titre: document.getElementById('titre').value.trim(),
      auteur: document.getElementById('auteur').value.trim(),
      prix: document.getElementById('prix').value,
      quantite: document.getElementById('quantite').value,
    };

    try {
      const reussi = await ajouterLivre(donnees);
      if (reussi) {
        // Retour au catalogue, qui affichera le message de succès
        window.location.href = 'index.html?message=ajout';
      }
    } catch (erreur) {
      afficherMessage('danger', "Erreur lors de l'ajout du livre. Vérifiez que l'API est lancée.");
      console.error(erreur);
    }
  });
}

// ===== Démarrage : on regarde quelle page est ouverte =====

if (document.getElementById('livres-body')) {
  initialiserCatalogue();
}

const formulaireAjout = document.getElementById('livre-form');
if (formulaireAjout) {
  initialiserFormulaireAjout(formulaireAjout);
}