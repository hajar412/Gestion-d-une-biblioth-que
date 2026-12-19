// ===== Configuration =====
const API_URL = 'http://127.0.0.1:8000/api/livres';
const ENTETES = {
  'Accept': 'application/json',
  'Content-Type': 'application/json',
};
const CHAMPS = ['titre', 'auteur', 'prix', 'quantite'];

// ===== Fonctions utilitaires (toutes les pages) =====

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

// Renvoie true si l'opération réussit, false sinon (validation ou livre introuvable)
async function envoyerLivre(methode, url, donnees) {
  const reponse = await fetch(url, {
    method: methode,
    headers: ENTETES,
    body: JSON.stringify(donnees),
  });

  if (reponse.status === 422) {
    const corps = await reponse.json();
    afficherErreursChamps(corps.errors);
    afficherMessage('warning', 'Veuillez corriger les champs en erreur.');
    return false;
  }

  if (reponse.status === 404) {
    afficherMessage('danger', "Ce livre n'existe plus.");
    return false;
  }

  if (!reponse.ok) {
    throw new Error('Erreur ' + reponse.status);
  }

  return true;
}

function lireDonneesFormulaire() {
  return {
    titre: document.getElementById('titre').value.trim(),
    auteur: document.getElementById('auteur').value.trim(),
    prix: document.getElementById('prix').value,
    quantite: document.getElementById('quantite').value,
  };
}

// ===== Page catalogue (index.html) =====

let livresAffiches = [];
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
        <a href="modifier.html?id=${livre.id}" class="btn btn-sm btn-outline-primary">Modifier</a>
        <button class="btn btn-sm btn-outline-danger btn-supprimer" data-id="${livre.id}">Supprimer</button>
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

function initialiserSuppression() {
  const modal = new bootstrap.Modal(document.getElementById('modal-suppression'));
  const boutonConfirmer = document.getElementById('confirmer-suppression');
  let idASupprimer = null;

  // Clic sur un bouton "Supprimer" du tableau : on ouvre la confirmation
  document.getElementById('livres-body').addEventListener('click', (evenement) => {
    const bouton = evenement.target.closest('.btn-supprimer');
    if (!bouton) {
      return;
    }
    idASupprimer = bouton.dataset.id;
    const livre = livresAffiches.find(l => String(l.id) === idASupprimer);
    document.getElementById('titre-a-supprimer').textContent = livre ? livre.titre : '';
    modal.show();
  });

  // Clic sur "Supprimer" dans la fenêtre : on envoie la requête DELETE
  boutonConfirmer.addEventListener('click', async () => {
    boutonConfirmer.disabled = true;
    try {
      const reponse = await fetch(`${API_URL}/${idASupprimer}`, {
        method: 'DELETE',
        headers: ENTETES,
      });
      modal.hide();

      if (reponse.status === 204) {
        afficherMessage('success', 'Livre supprimé avec succès.');
      } else if (reponse.status === 404) {
        afficherMessage('warning', "Ce livre n'existe plus.");
      } else {
        throw new Error('Erreur ' + reponse.status);
      }

      await chargerLivres(); // on actualise le tableau
    } catch (erreur) {
      modal.hide();
      afficherMessage('danger', 'Erreur lors de la suppression du livre.');
      console.error(erreur);
    } finally {
      boutonConfirmer.disabled = false;
    }
  });
}


function initialiserCatalogue() {
  const MESSAGES_SUCCES = {
    ajout: 'Livre ajouté avec succès.',
    modification: 'Livre modifié avec succès.',
    suppression: 'Livre supprimé avec succès.',
  };

  const parametres = new URLSearchParams(window.location.search);
  const cle = parametres.get('message');
  if (MESSAGES_SUCCES[cle]) {
    afficherMessage('success', MESSAGES_SUCCES[cle]);
    history.replaceState(null, '', 'index.html');
  }

  initialiserSuppression();
  chargerLivres();
}

// ===== Page d'ajout (ajouter.html) =====

function initialiserFormulaireAjout(formulaire) {
  formulaire.addEventListener('submit', async (evenement) => {
    evenement.preventDefault();
    effacerErreurs();

    try {
      const reussi = await envoyerLivre('POST', API_URL, lireDonneesFormulaire());
      if (reussi) {
        window.location.href = 'index.html?message=ajout';
      }
    } catch (erreur) {
      afficherMessage('danger', "Erreur lors de l'ajout du livre. Vérifiez que l'API est lancée.");
      console.error(erreur);
    }
  });
}

// ===== Page de modification (modifier.html) =====

async function initialiserFormulaireModification(formulaire) {
  const id = new URLSearchParams(window.location.search).get('id');

  if (!id) {
    afficherMessage('danger', 'Aucun livre sélectionné.');
    formulaire.classList.add('d-none');
    return;
  }

  // 1. Charger le livre et pré-remplir le formulaire
  try {
    const reponse = await fetch(`${API_URL}/${id}`, { headers: ENTETES });

    if (reponse.status === 404) {
      afficherMessage('danger', 'Livre introuvable.');
      formulaire.classList.add('d-none');
      return;
    }
    if (!reponse.ok) {
      throw new Error('Erreur ' + reponse.status);
    }

    const resultat = await reponse.json();
    CHAMPS.forEach(champ => {
      document.getElementById(champ).value = resultat.data[champ];
    });
  } catch (erreur) {
    afficherMessage('danger', "Impossible de charger le livre. Vérifiez que l'API est lancée.");
    formulaire.classList.add('d-none');
    console.error(erreur);
    return;
  }

  // 2. Envoyer les modifications (PUT = modification complète)
  formulaire.addEventListener('submit', async (evenement) => {
    evenement.preventDefault();
    effacerErreurs();

    try {
      const reussi = await envoyerLivre('PUT', `${API_URL}/${id}`, lireDonneesFormulaire());
      if (reussi) {
        window.location.href = 'index.html?message=modification';
      }
    } catch (erreur) {
      afficherMessage('danger', 'Erreur lors de la modification du livre.');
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

const formulaireModification = document.getElementById('modifier-form');
if (formulaireModification) {
  initialiserFormulaireModification(formulaireModification);
}