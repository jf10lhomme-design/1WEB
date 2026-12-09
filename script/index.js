import { recherche, film } from "./api.js";

const boutonplus = document.getElementById("charger");
const rangement = document.getElementById("emplacement");


const filmsEnAvant = [
    "Ready player one",
    "Alice in Wonderland",
    "The Nightmare Before Christmas",
    "Pirates of the Caribbean: The Curse of the Black Pearl"
];

const filmsPossibles = [
    "Inception",
    "Interstellar",
    "Garfield",
    "Flash",
    "Jurassic Park",
    "The Matrix",
    "Back to the Future",
    "Gladiator",
    "Forrest Gump",
    "Avatar",
    "The Truman Show",
    "Shrek",
    "Toy Story",
    "Spirited Away",
    "The Avengers",
    "Batman",
    "La La Land",
    "Jaws",
    "Marvel",
    "Superman"

];

async function obtenirFilm(titre) {
    const resultats = await recherche(titre);
    if (!resultats.Search || resultats.Search.length === 0) {
        throw new Error(resultats.Error || `Film introuvable : ${titre}`);
    }

    const resultat = resultats.Search.find(
        movie => movie.Title.toLowerCase() === titre.toLowerCase()
    ) || resultats.Search[0];
    const movie = await film(resultat.imdbID);
    if (movie.Response === "False") {
        throw new Error(movie.Error || `Impossible de charger le film : ${titre}`);
    }
    return movie;
}

function choisirFilmsAleatoires() {
    const choix = [...filmsPossibles];
    const selection = [];
    for (let i = 0; i < 4; i++) {
        const index = Math.floor(Math.random() * choix.length);
        selection.push(choix.splice(index, 1)[0]);
    }
    return selection;
}

async function chargement(titres) {
    boutonplus.disabled = true;

    try {
        const filmsComplets = await Promise.all(titres.map(obtenirFilm));
        const affiches = filmsComplets.map(movie => {
            const resume = movie.Plot && movie.Plot !== "N/A"
                ? movie.Plot
                : "Résumé indisponible.";

            return `
            <article class="affichefilm">
                <h3>${movie.Title}</h3>
                ${movie.Poster && movie.Poster !== "N/A"
                    ? `<img src="${movie.Poster}" alt="${movie.Title}">`
                    : ""}
                <p><strong>Résumé :</strong> ${resume}</p>
                <a href="movie.html?id=${movie.imdbID}">
                    <br>En savoir plus
                </a>
            </article>
        `;
        }).join("");
        rangement.insertAdjacentHTML("beforeend", affiches);
    }

    catch (error) {
        const message = error instanceof Error
            ? `Impossible de charger les films : ${error.message}`
            : "Impossible de charger les films.";
        const erreur = document.createElement("p");
        erreur.textContent = message;
        rangement.appendChild(erreur);
    } finally {
        boutonplus.disabled = false;
    }
}

chargement(filmsEnAvant);

boutonplus.addEventListener("click", () => {
    chargement(choisirFilmsAleatoires());
});