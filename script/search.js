import { recherche, film } from "./api.js";

const filtre = document.getElementById("filter");
const afficherDetails = document.getElementById("detail");
const resultat = document.getElementById("resultat");
const boutonChargement = document.getElementById("charger");

let rechercheEnCours = 0;
let temporisateur;
let pageCourante = 1;
let totalResultats = 0;
let chargementEnCours = false;

function mettreDateAuFormatFrancais(valeur, annee) {

    // verification si une valeur est fournie entièrement, sinon on retourne l'année ou un message par défaut disant "Date indisponible."

    if (!valeur || valeur === "N/A") {
        return annee || "Date indisponible.";
    }

    // Création d'un objet Date à partir de la valeur fournie

    const date = new Date(valeur);
    if (Number.isNaN(date.getTime())) {
        return valeur;
    }

    // Formatage de la date au format français au format "jour mois année" (ex: 15 janvier 2023)

    return date.toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

// Fonction pour afficher un message dans la zone de résultat
function afficherMessage(message) {
    // On vide la zone de résultat avant d'afficher le message puis
    resultat.replaceChildren();
    const paragraphe = document.createElement("p");
    paragraphe.className = "message";
    paragraphe.textContent = message;
    resultat.appendChild(paragraphe);
}

// Fonction pour créer les détails d'un film
function creerDetails(movie, visibles = false) {
    // Création d'un élément div pour contenir les détails du film
    const details = document.createElement("div");
    // On définit la classe CSS de l'élément en fonction de la visibilité souhaitée
    details.className = visibles
        ? "details-affiche details-affiche--visible"
        : "details-affiche";

    // Création d'un élément p pour afficher la date de sortie du film via la fonction mettreDateAuFormatFrancais
    const date = document.createElement("p");
    date.textContent = `Date de sortie : ${mettreDateAuFormatFrancais(movie.Released, movie.Year)}`;
    details.appendChild(date);

    // Création d'un élément p pour afficher le résumé du film
    const resume = document.createElement("p");
    resume.textContent = movie.Plot && movie.Plot !== "N/A"
        ? `Résumé : ${movie.Plot}`
        : "Résumé indisponible.";
    details.appendChild(resume);

    return details;
}

// Fonction pour créer un lien vers la page du film via son identifiant IMDb
function creerLienFilm(movie) {
    const lien = document.createElement("a");
    lien.className = "lien-film";
    lien.href = `movie.html?id=${encodeURIComponent(movie.imdbID)}`;
    lien.textContent = "Voir le film";
    return lien;
}

// Fonction pour charger les films en fonction du titre recherché et de la page demandée
// page = 1 par défaut si aucun argument n'est fourni
async function chargerFilms(numeroRecherche, page) {
    const titre = filtre.value.trim();
    if (!titre) {
        afficherMessage("Saisissez un titre pour rechercher des films.");
        return;
    }
    // On indique que le chargement est en cours et on désactive le bouton de chargement
    chargementEnCours = true;
    boutonChargement.disabled = true;
    if (page === 1) {
        afficherMessage("Recherche en cours...");
    }
    // On effectue la recherche via l'API OMDb et on attend la réponse
    try {
        const donnees = await recherche(titre, page);
        if (numeroRecherche !== rechercheEnCours) {
            return;
        }
        if (donnees.Response === "False" || !donnees.Search) {
            if (page === 1) {
                afficherMessage(donnees.Error || "Aucun film trouvé.");
            }
            boutonChargement.hidden = true;
            return;
        }
        totalResultats = Number(donnees.totalResults) || donnees.Search.length;

        // On récupère les détails des films si l'option est cochée, sinon on utilise les données de base
        const films = afficherDetails.checked
            ? await Promise.all(donnees.Search.map(async movie => {
                const details = await film(movie.imdbID);
                return details.Response === "False"
                    ? { ...movie, Plot: "N/A", Released: "N/A" }
                    : details;
            }))
            : donnees.Search;

        if (numeroRecherche !== rechercheEnCours) {
            return;
        }

        if (page === 1) {
            resultat.replaceChildren();
        }
        films.forEach(movie => {
            if (movie.Response === "False") {
                return;
            }

            const carte = document.createElement("article");
            carte.className = "film";

            const titreFilm = document.createElement("h2");
            titreFilm.textContent = movie.Title;
            carte.appendChild(titreFilm);
            // On vérifie si l'affiche du film est disponible et on crée la zone d'affiche en conséquence
            if (movie.Poster && movie.Poster !== "N/A") {
                const zoneAffiche = document.createElement("div");
                zoneAffiche.className = "zone-affiche";


                // On crée un lien vers la page du film et on y ajoute l'affiche du film
                const lienAffiche = document.createElement("a");
                lienAffiche.className = "lien-affiche";
                lienAffiche.href = `movie.html?id=${encodeURIComponent(movie.imdbID)}`;
                lienAffiche.setAttribute("aria-label", `Voir les détails de ${movie.Title}`);

                const affiche = document.createElement("img");
                affiche.src = movie.Poster;
                affiche.alt = `Affiche de ${movie.Title}`;
                affiche.addEventListener("error", () => {
                    carte.querySelector(".lien-film--detail")?.remove();
                    const indisponible = document.createElement("div");
                    indisponible.className = "affiche-indisponible";
                    indisponible.textContent = "Affiche indisponible.";
                    zoneAffiche.replaceChildren(
                        indisponible,
                        creerLienFilm(movie)
                    );
                    // Si l'option d'affichage des détails est cochée, on ajoute les détails du film sous l'affiche
                    if (afficherDetails.checked) {
                        zoneAffiche.appendChild(creerDetails(movie, true));
                    }
                }, { once: true });
                // On ajoute l'affiche et le lien vers la page du film dans la zone d'affiche
                lienAffiche.appendChild(affiche);
                zoneAffiche.appendChild(lienAffiche);
                // Si l'option d'affichage des détails est cochée, on ajoute les détails du film sous l'affiche
                if (afficherDetails.checked) {
                    zoneAffiche.appendChild(creerDetails(movie));
                }
                carte.appendChild(zoneAffiche);

                // Si l'affiche est disponible, on ajoute le lien vers la page du film et éventuellement les détails
                if (afficherDetails.checked) {
                    const lienSousAffiche = creerLienFilm(movie);
                    lienSousAffiche.classList.add("lien-film--detail");
                    carte.appendChild(lienSousAffiche);
                }
            } 
            // Si l'affiche n'est pas disponible, on affiche un message et le lien vers la page du film
            else {
                const indisponible = document.createElement("div");
                indisponible.className = "affiche-indisponible";
                indisponible.textContent = "Affiche indisponible.";
                carte.appendChild(indisponible);
                carte.appendChild(creerLienFilm(movie));
                if (afficherDetails.checked) {
                    carte.appendChild(creerDetails(movie, true));
                }
            }

            resultat.appendChild(carte);
        });

        // Si aucun film n'a été trouvé, on affiche un message approprié
        if (!resultat.childElementCount) {
            afficherMessage("Aucun film trouvé.");
        }

        // On met à jour la page courante et on affiche ou masque le bouton de chargement en fonction du nombre total de résultats
        pageCourante = page;
        boutonChargement.hidden = page * 10 >= totalResultats;
    } catch (error) {
        if (numeroRecherche !== rechercheEnCours) {
            return;
        }
        if (page === 1) {
            afficherMessage("Une erreur est survenue pendant la recherche.");
        }
        console.error(error);
    } finally {
        if (numeroRecherche === rechercheEnCours) {
            chargementEnCours = false;
            boutonChargement.disabled = false;
        }
    }
}

// Fonction pour lancer la recherche avec un délai pour éviter de surcharger l'API lors de la saisie rapide
function lancerRecherche() {
    rechercheEnCours++;
    const numeroRecherche = rechercheEnCours;
    pageCourante = 1;
    boutonChargement.hidden = true;
    clearTimeout(temporisateur);
    temporisateur = setTimeout(() => chargerFilms(numeroRecherche, 1), 200);
}


// Événements pour lancer la recherche lorsque l'utilisateur saisit un titre ou change l'option d'affichage des détails
filtre.addEventListener("input", lancerRecherche);
afficherDetails.addEventListener("change", lancerRecherche);
boutonChargement.addEventListener("click", () => {
    if (chargementEnCours) {
        return;
    }
    rechercheEnCours++;
    chargerFilms(rechercheEnCours, pageCourante + 1);
});