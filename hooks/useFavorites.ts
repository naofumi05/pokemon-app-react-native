import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

const FAVORITES_KEY = 'pokemon_favorites';

export const useFavorites = () => {
    const [favorites, setFavorites] = useState<number[]>([]);

    useEffect(() => {
        loadFavorites();
    }, []);

    const loadFavorites = async () => {
        try {
            const stored = await AsyncStorage.getItem(FAVORITES_KEY);
            if (stored) {
                setFavorites(JSON.parse(stored));
            }
        } catch (error) {
            console.error('Error loading favorites:', error);
        }
    };

    const toggleFavorite = async (id: number) => {
        try {
            let newFavorites;
            if (favorites.includes(id)) {
                newFavorites = favorites.filter(favId => favId !== id);
            } else {
                newFavorites = [...favorites, id];
            }
            setFavorites(newFavorites);
            await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(newFavorites));
            return !favorites.includes(id);
        } catch (error) {
            console.error('Error toggling favorite:', error);
            return false;
        }
    };

    const isFavorite = (id: number) => favorites.includes(id);

    return { favorites, toggleFavorite, isFavorite, refreshFavorites: loadFavorites };
};
