const API_URL = 'http://127.0.0.1:8000/api/livres';
const ENTETES = {
  'Accept': 'application/json',
  'Content-Type': 'application/json',
};

// Évite d'injecter du HTML venant de la base dans la page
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

chargerLivres();