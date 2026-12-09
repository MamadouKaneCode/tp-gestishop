// js/ui/authView.js — branchement du formulaire d'inscription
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
        email: erreur instanceof Error ? erreur.message : "Une erreur est survenue.",
      });
    }
  });
};
export const afficherConnexion = (conteneur) => { conteneur.innerHTML = "<h1>Connexion</h1>"; };
export const afficherInscription = (conteneur) => { conteneur.innerHTML = "<h1>Inscription</h1>"; };