// js/ui/authView.js
import { inscrire, connecter } from "../services/auth.js";
import { validerInscription } from "../utils/validators.js";
import { toast } from "../utils/helpers.js";

const afficherErreurs = (form, erreurs) => {
  form.querySelectorAll("[data-erreur]").forEach((element) => {
    element.textContent = "";
  });

  Object.entries(erreurs).forEach(([champ, message]) => {
    const element = form.querySelector(`[data-erreur="${champ}"]`);

    if (element) {
      element.textContent = message;
    }
  });
};

const brancherInscription = (form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const donnees = Object.fromEntries(new FormData(form));
    const { confirmation, ...compte } = donnees;

    const erreurs = validerInscription(donnees);
    afficherErreurs(form, erreurs);

    if (Object.keys(erreurs).length > 0) {
      return;
    }

    try {
      inscrire(compte); // Le service force le rôle à "user".
      connecter(compte.email, compte.motDePasse);
      toast(`Bienvenue ${compte.prenom} !`);
      location.hash = "#/produits";
    } catch (erreur) {
      afficherErreurs(form, {
        email:
          erreur instanceof Error ? erreur.message : "Une erreur est survenue.",
      });
    }
  });
};

const brancherConnexion = (form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const { email, motDePasse } = Object.fromEntries(new FormData(form));

    try {
      const session = connecter(email, motDePasse);
      toast(`Bienvenue ${session.prenom} !`);
      location.hash = "#/produits";
    } catch ({ message }) {
      afficherErreurs(form, { general: message });
    }
  });
};

export const afficherInscription = (conteneur) => {
  conteneur.innerHTML = `
    <section class="carte">
      <h1>Créer un compte</h1>
      <form id="form-inscription" novalidate>

        <label for="prenom">Prénom *</label>
        <input id="prenom" name="prenom">
        <p class="erreur" data-erreur="prenom"></p>

        <label for="nom">Nom *</label>
        <input id="nom" name="nom">
        <p class="erreur" data-erreur="nom"></p>

        <label for="email">Email *</label>
        <input id="email" name="email" type="email">
        <p class="erreur" data-erreur="email"></p>

        <label for="motDePasse">Mot de passe *</label>
        <input id="motDePasse" name="motDePasse" type="password">
        <p class="erreur" data-erreur="motDePasse"></p>

        <label for="confirmation">Confirmer le mot de passe *</label>
        <input id="confirmation" name="confirmation" type="password">
        <p class="erreur" data-erreur="confirmation"></p>

        <button class="btn btn--primary" type="submit">Créer mon compte</button>
      </form>
      <p>Déjà inscrit ? <a href="#/connexion">Se connecter</a></p>
    </section>`;

  brancherInscription(conteneur.querySelector("form"));
};

export const afficherConnexion = (conteneur) => {
  conteneur.innerHTML = `
    <section class="carte">
      <h1>Connexion</h1>
      <form id="form-connexion" novalidate>
        <p class="erreur" data-erreur="general"></p>

        <label for="email">Adresse email</label>
        <input id="email" name="email" type="email">

        <label for="motDePasse">Mot de passe</label>
        <input id="motDePasse" name="motDePasse" type="password">

        <button class="btn btn--primary" type="submit">Se connecter</button>
      </form>
      <p>Pas encore de compte ? <a href="#/inscription">Créer un compte</a></p>
    </section>`;

  brancherConnexion(conteneur.querySelector("form"));
};