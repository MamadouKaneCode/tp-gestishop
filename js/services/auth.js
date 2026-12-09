// js/services/auth.js
import { KEYS, lire, ecrire, supprimer } from "./storage.js";
import { nextId } from "../utils/helpers.js";

export const getSession = () => lire(KEYS.SESSION, null);
export const estConnecte = () => getSession() !== null;
export const estAdmin = () => getSession()?.role === "admin";

// Garde côté service : même si un bouton est affiché par erreur, l'action est refusée
export const exigerConnexion = () => {
    if (!estConnecte()) throw new Error("Action réservée aux utilisateurs connectés.");
};

export const inscrire = ({ prenom, nom, email, motDePasse, role = "user" }) => {
    const users = lire(KEYS.USERS);
    const emailNormalise = email.trim().toLowerCase();

    if (users.some((u) => u.email === emailNormalise)) {
        throw new Error("Un compte existe déjà avec cet email."); // RG02
    }

    // RG04 + RG05 : le rôle admin n'est accordé QUE si un admin est connecté
    const roleFinal = role === "admin" && estAdmin() ? "admin" : "user";

    const utilisateur = {
        id: nextId(users),
        prenom: prenom.trim(),
        nom: nom.trim(),
        email: emailNormalise,
        motDePasse, // en clair : simulation pédagogique uniquement !
        role: roleFinal,
        creeLe: new Date().toISOString(),
    };

    ecrire(KEYS.USERS, [...users, utilisateur]); // SPREAD
    return utilisateur;
};

export const connecter = (email, motDePasse) => {

    // 1. Retrouver l'utilisateur (email normalisé ET mot de passe identiques)
    const emailNormalise = email.trim().toLowerCase();
    const utilisateur = lire(KEYS.USERS).find(
        (u) => u.email === emailNormalise && u.motDePasse === motDePasse
    );

    // 2. Introuvable : message générique (on ne révèle pas quels comptes existent)
    if (!utilisateur) throw new Error("Email ou mot de passe incorrect.");

    // 3. REST : on retire le mot de passe (RG15)
    const { motDePasse: mdp, ...session } = utilisateur;

    // 4. Enregistrer la session puis la retourner

    const emailNormalise = email.trim().toLowerCase();
    const users = lire(KEYS.USERS);
    const utilisateur = users.find((u) => u.email === emailNormalise && u.motDePasse === motDePasse);

    if (!utilisateur) {
        throw new Error("Email ou mot de passe incorrect.");
    }

    // Retirer le mot de passe grâce au REST :
    const { motDePasse: mdp, ...session } = utilisateur;

    ecrire(KEYS.SESSION, session);
    return session;
};

export const deconnecter = () => supprimer(KEYS.SESSION);