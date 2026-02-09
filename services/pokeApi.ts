import axios from 'axios';

const BASE_URL = 'https://pokeapi.co/api/v2';

export interface PokemonBasic {
    id: number;
    name: string;
    url: string;
    types: string[];
    sprite: string;
    hp: number;
}

export const fetchPokemonDetailsForList = async (list: any[]): Promise<PokemonBasic[]> => {
    const details = await Promise.all(
        list.map(async (pokemon: any) => {
            const id = pokemon.url.split('/')[6];
            const detailResponse = await axios.get(pokemon.url);
            return {
                id: parseInt(id),
                name: pokemon.name,
                url: pokemon.url,
                types: detailResponse.data.types.map((t: any) => t.type.name),
                sprite: detailResponse.data.sprites.other['official-artwork'].front_default || detailResponse.data.sprites.front_default,
                hp: detailResponse.data.stats.find((s: any) => s.stat.name === 'hp')?.base_stat || 0,
            };
        })
    );
    return details;
};

export const getPokemonList = async (limit = 20, offset = 0): Promise<PokemonBasic[]> => {
    try {
        const response = await axios.get(`${BASE_URL}/pokemon?limit=${limit}&offset=${offset}`);
        const results = response.data.results;
        return await fetchPokemonDetailsForList(results);
    } catch (error) {
        console.error('Error fetching pokemon list:', error);
        return [];
    }
};

export const getAllPokemonLite = async () => {
    try {
        const response = await axios.get(`${BASE_URL}/pokemon?limit=10000&offset=0`);
        return response.data.results;
    } catch (error) {
        console.error('Error fetching all pokemon lite:', error);
        return [];
    }
};

export const getPokemonDetails = async (id: number | string) => {
    try {
        const response = await axios.get(`${BASE_URL}/pokemon/${id}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching pokemon details:', error);
        throw error;
    }
};

export const getPokemonSpecies = async (id: number | string) => {
    try {
        const response = await axios.get(`${BASE_URL}/pokemon-species/${id}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching pokemon species:', error);
        throw error;
    }
};

export const getEvolutionChain = async (url: string) => {
    try {
        const response = await axios.get(url);
        return response.data;
    } catch (error) {
        console.error('Error fetching evolution chain:', error);
        throw error;
    }
};

export const getAbilityDetails = async (url: string) => {
    try {
        const response = await axios.get(url);
        return response.data;
    } catch (error) {
        console.error('Error fetching ability details:', error);
        throw error;
    }
};

export const getPokemonByType = async (type: string) => {
    try {
        const response = await axios.get(`${BASE_URL}/type/${type}`);
        return response.data.pokemon.map((p: any) => p.pokemon);
    } catch (error) {
        console.error('Error fetching pokemon by type:', error);
        return [];
    }
};

export const getPokemonEncounters = async (id: number | string) => {
    try {
        const response = await axios.get(`${BASE_URL}/pokemon/${id}/encounters`);
        return response.data;
    } catch (error) {
        console.error('Error fetching pokemon encounters:', error);
        return [];
    }
};
