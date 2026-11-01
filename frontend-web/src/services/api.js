const API_URL = "https://conectaedu-4df5.onrender.com";

export function apiUrl(caminho) {
    return `${API_URL}${caminho.startsWith("/") ? caminho : `/${caminho}`}`;
}