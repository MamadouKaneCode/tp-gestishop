
import { KEYS, lire, ecrire } from "../services/storage.js";

import {
    nextId,
    toast,
    formatPrix,
    escapeHtml
} from "../utils/helpers.js";


// ==================================================
// 1. FORMULAIRE POUR AJOUTER OU MODIFIER UN PRODUIT
// ==================================================

const ouvrirFormulaireProduit = (
    categories,
    callback,
    produitAModifier = null
) => {

    const modale = document.querySelector("#modale");

    const modeModification = produitAModifier !== null;

    const optionsCategories = categories.map((categorie) => `
        <option
            value="${escapeHtml(categorie.code)}"
            ${modeModification && produitAModifier.categorie === categorie.code ? "selected" : ""}
        >
            ${escapeHtml(categorie.libelle)}
        </option>
    `).join("");

    modale.innerHTML = `

        <form id="form-produit" class="formulaire">

            <h2>
                ${modeModification ? "Modifier le produit" : "Nouveau produit"}
            </h2>

            <input
                type="hidden"
                name="id"
                value="${modeModification ? produitAModifier.id : ""}"
            >

            <label for="nom">Nom du produit</label>
            <input
                type="text"
                id="nom"
                name="nom"
                value="${modeModification ? escapeHtml(produitAModifier.nom) : ""}"
                required
            >

            <label for="categorie">Catégorie</label>
            <select id="categorie" name="categorie" required>
                <option value="">Choisir une catégorie</option>
                ${optionsCategories}
            </select>

            <label for="prix">Prix (FCFA)</label>
            <input
                type="number"
                id="prix"
                name="prix"
                min="1"
                step="1"
                value="${modeModification ? produitAModifier.prix : ""}"
                required
            >

            <label for="stock">Quantité en stock</label>
            <input
                type="number"
                id="stock"
                name="stock"
                min="0"
                step="1"
                value="${modeModification ? produitAModifier.stock : ""}"
                required
            >

            <label for="note">Note (sur 5)</label>
            <input
                type="number"
                id="note"
                name="note"
                min="0"
                max="5"
                step="0.1"
                value="${modeModification ? produitAModifier.note : 0}"
                required
            >

            <div class="formulaire__actions">

                <button type="button" id="btn-annuler">
                    Annuler
                </button>

                <button type="submit">
                    ${modeModification ? "Enregistrer les modifications" : "Enregistrer"}
                </button>

            </div>

        </form>

    `;

    modale.showModal();

    const formulaire = document.querySelector("#form-produit");

    document.querySelector("#btn-annuler").addEventListener("click", () => {
        modale.close();
    });

    formulaire.addEventListener("submit", (event) => {

        event.preventDefault();

        const donnees = new FormData(formulaire);

        const id = donnees.get("id");
        const nom = donnees.get("nom").trim();
        const categorie = donnees.get("categorie");
        const prix = Number(donnees.get("prix"));
        const stock = Number(donnees.get("stock"));
        const note = Number(donnees.get("note"));

        if (
            nom.length < 2 ||
            categorie === "" ||
            !Number.isInteger(prix) ||
            prix <= 0 ||
            !Number.isInteger(stock) ||
            stock < 0 ||
            !Number.isFinite(note) ||
            note < 0 ||
            note > 5
        ) {
            toast("Veuillez vérifier les informations saisies.", "erreur");
            return;
        }

        const produits = lire(KEYS.PRODUITS);

        if (modeModification) {

            const produitsModifies = produits.map((produit) => {

                if (produit.id === Number(id)) {

                    return {
                        ...produit,
                        nom,
                        categorie,
                        prix,
                        stock,
                        note
                    };

                }

                return produit;

            });

            ecrire(KEYS.PRODUITS, produitsModifies);

            toast("Produit modifié avec succès !");

        } else {

            const nouveauProduit = {
                id: nextId(produits),
                nom,
                categorie,
                prix,
                stock,
                note
            };

            ecrire(KEYS.PRODUITS, [...produits, nouveauProduit]);

            toast("Produit ajouté avec succès !");

        }

        modale.close();

        callback();

    });

};


// ==================================================
// 2. AFFICHER LES PRODUITS
// ==================================================

export const afficherProduits = (conteneur, session) => {

    console.log("SESSION :", session);
    console.log("PRODUITS :", lire(KEYS.PRODUITS));

    const produits = lire(KEYS.PRODUITS);
    const categories = lire(KEYS.CATEGORIES);

    conteneur.innerHTML = `

        <section class="produits">

            <div class="produits__entete">

                <div>
                    <h1>Gestion des produits</h1>
                    <p>Gérez votre catalogue de produits.</p>
                </div>

                ${session ? `
                    <button id="btn-nouveau-produit">
                        + Nouveau produit
                    </button>
                ` : ""}

            </div>

            <div class="produits__filtres">

                <input
                    type="search"
                    id="recherche-produit"
                    placeholder="Rechercher un produit..."
                >

                <select id="filtre-categorie">

                    <option value="">Toutes les catégories</option>

                    ${categories.map((categorie) => `
                        <option value="${escapeHtml(categorie.code)}">
                            ${escapeHtml(categorie.libelle)}
                        </option>
                    `).join("")}

                </select>

            </div>

            <p id="nombre-produits"></p>

            <div class="tableau-conteneur">

                <table class="tableau">

                    <thead>
                        <tr>
                            <th>Produit</th>
                            <th>Catégorie</th>
                            <th>Prix</th>
                            <th>Stock</th>
                            <th>Note</th>
                            ${session ? "<th>Actions</th>" : ""}
                        </tr>
                    </thead>

                    <tbody id="liste-produits"></tbody>

                </table>

            </div>

        </section>

    `;


    // ==================================================
    // 3. AFFICHER ET FILTRER LES PRODUITS
    // ==================================================

    const afficherListe = () => {

        const recherche = document
            .querySelector("#recherche-produit")
            .value
            .toLowerCase()
            .trim();

        const categorieChoisie = document
            .querySelector("#filtre-categorie")
            .value;

        const produitsFiltres = produits.filter((produit) => {

            const correspondNom = produit.nom
                .toLowerCase()
                .includes(recherche);

            const correspondCategorie =
                categorieChoisie === "" ||
                produit.categorie === categorieChoisie;

            return correspondNom && correspondCategorie;

        });

        const liste = document.querySelector("#liste-produits");

        liste.innerHTML = produitsFiltres.map((produit) => {

            const categorie = categories.find(
                (cat) => cat.code === produit.categorie
            );

            const nomCategorie = categorie
                ? categorie.libelle
                : produit.categorie;

            let etatStock;

            if (produit.stock === 0) {
                etatStock = "Rupture de stock";
            } else if (produit.stock <= 5) {
                etatStock = `Stock faible (${produit.stock})`;
            } else {
                etatStock = produit.stock;
            }

            return `

                <tr>

                    <td>${escapeHtml(produit.nom)}</td>

                    <td>${escapeHtml(nomCategorie)}</td>

                    <td>${formatPrix(produit.prix)}</td>

                    <td>${etatStock}</td>

                    <td>${produit.note} / 5</td>

                    ${session ? `
                        <td>

                            <button
                                type="button"
                                class="btn-modifier"
                                data-id="${produit.id}"
                            >
                                Modifier
                            </button>

                            <button
                                type="button"
                                class="btn-supprimer"
                                data-id="${produit.id}"
                            >
                                Supprimer
                            </button>

                        </td>
                    ` : ""}

                </tr>

            `;

        }).join("");

        document.querySelector("#nombre-produits").textContent =
            `${produitsFiltres.length} produit(s) trouvé(s)`;

    };


    // ==================================================
    // 4. RECHERCHE ET FILTRAGE
    // ==================================================

    document
        .querySelector("#recherche-produit")
        .addEventListener("input", afficherListe);

    document
        .querySelector("#filtre-categorie")
        .addEventListener("change", afficherListe);


    // ==================================================
    // 5. AJOUTER UN PRODUIT
    // ==================================================

    const boutonNouveau = document.querySelector("#btn-nouveau-produit");

    if (boutonNouveau) {

        boutonNouveau.addEventListener("click", () => {

            ouvrirFormulaireProduit(
                categories,
                () => afficherProduits(conteneur, session)
            );

        });

    }


    // ==================================================
    // 6. MODIFIER UN PRODUIT
    // ==================================================

    document
        .querySelector("#liste-produits")
        .addEventListener("click", (event) => {

            if (!session) return;

            const bouton = event.target.closest(".btn-modifier");

            if (!bouton) return;

            const id = Number(bouton.dataset.id);

            const produitAModifier = produits.find(
                (produit) => produit.id === id
            );

            if (!produitAModifier) return;

            ouvrirFormulaireProduit(
                categories,
                () => afficherProduits(conteneur, session),
                produitAModifier
            );

        });


    // ==================================================
    // 7. SUPPRIMER UN PRODUIT
    // ==================================================

    document
        .querySelector("#liste-produits")
        .addEventListener("click", (event) => {

            if (!session) return;

            const bouton = event.target.closest(".btn-supprimer");

            if (!bouton) return;

            const id = Number(bouton.dataset.id);

            const produitASupprimer = produits.find(
                (produit) => produit.id === id
            );

            if (!produitASupprimer) return;

            const confirmation = window.confirm(
                `Supprimer « ${produitASupprimer.nom} » ?\n\nCette action est définitive. Le produit sera retiré du catalogue pour tous les utilisateurs.`
            );

            if (!confirmation) return;

            const produitsRestants = produits.filter(
                (produit) => produit.id !== id
            );

            ecrire(KEYS.PRODUITS, produitsRestants);

            toast("Produit supprimé avec succès !");

            afficherProduits(conteneur, session);

        });


    // ==================================================
    // 8. AFFICHAGE INITIAL
    // ==================================================

    afficherListe();

};
