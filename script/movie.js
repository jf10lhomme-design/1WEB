

import {movie} from './api.js';


const params = new URLSearchParams(window.location.search);
const id = params.get('id');
const emplacement = document.getElementById('contenu');
const titre = document.getElementById('titre');

async function afficherFilm() {
    const film = await movie(id);
    document.getElementById('titre').textContent = film.title;

    const date = film.Released !== "N/A"
    ? new Date(film.Released).toLocaleDateString("fr-FR", { year: "numeric", month: "long", day: "numeric" })
    : "Date de sortie indisponible.";

    const notes = film.Ratings.map(rating => `${rating.Source}: ${rating.Value}`).join("<br>") || "Notes indisponibles.";

    titre.textContent = film.Title;
    
    emplacement.innerHTML = `
        <div>
            <h1>${film.Title}</h1>
            ${film.Poster !== "N/A" ? `<img src="${film.Poster}" alt="${film.Title}">` : ""}
        </div>
        <div class="contenu-details-film">
            <p class="titre-film">Description</p>
            <p><strong>Résumé :</strong> ${film.Plot && film.Plot !== "N/A" ? film.Plot : "Résumé indisponible."}</p>
            <p><strong>Genre :</strong> ${film.Genre && film.Genre !== "N/A" ? film.Genre : "Genre indisponible."}</p>
            <p><strong>Acteurs :</strong> ${film.Actors && film.Actors !== "N/A" ? film.Actors : "Acteurs indisponibles."}</p>
            <p><strong>Date de sortie :</strong> ${date}</p>
            <p><strong>Notes :</strong><br>${notes}</p>
        </div>
    `;
};

afficherFilm();