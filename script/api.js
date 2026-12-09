const macle = "ffc5507f" ;
const url = "https://www.omdbapi.com/";


export async function recherche(search, page = 1) {
    const response = await fetch(
        `${url}?apikey=${macle}&s=${encodeURIComponent(search)}&page=${page}`
    );
    return response.json();
}

export async function movie(id) {
    const response = await fetch(
        `${url}?apikey=${macle}&i=${encodeURIComponent(id)}&plot=full`
    );
    return response.json();
}

export async function film(id) {
    const response = await fetch(
        `${url}?apikey=${macle}&i=${encodeURIComponent(id)}&plot=short`
    );
    return response.json();
}