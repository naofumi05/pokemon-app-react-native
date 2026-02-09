import { useFocusEffect } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { PokemonCard } from '../../components/PokemonCard';
import { useFavorites } from '../../hooks/useFavorites';
import { getPokemonDetails, PokemonBasic } from '../../services/pokeApi';

export default function FavoritesScreen() {
    const { favorites, refreshFavorites } = useFavorites();
    const [favoritePokemon, setFavoritePokemon] = useState<PokemonBasic[]>([]);
    const [loading, setLoading] = useState(false);

    useFocusEffect(
        useCallback(() => {
            refreshFavorites();
        }, [])
    );

    useEffect(() => {
        loadFavoriteDetails();
    }, [favorites]);

    const loadFavoriteDetails = async () => {
        if (favorites.length === 0) {
            setFavoritePokemon([]);
            return;
        }

        setLoading(true);
        try {
            const details = await Promise.all(
                favorites.map(async (id) => {
                    const data = await getPokemonDetails(id);
                    return {
                        id: data.id,
                        name: data.name,
                        url: `https://pokeapi.co/api/v2/pokemon/${data.id}/`,
                        types: data.types.map((t: any) => t.type.name),
                        sprite: data.sprites.other['official-artwork'].front_default || data.sprites.front_default,
                    };
                })
            );
            setFavoritePokemon(details);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Favoritos</Text>
            </View>

            {loading ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color="#000" />
                </View>
            ) : favoritePokemon.length === 0 ? (
                <View style={styles.center}>
                    <Text style={styles.emptyText}>¡Aún no tienes favoritos!</Text>
                </View>
            ) : (
                <FlatList
                    data={favoritePokemon}
                    renderItem={({ item }) => <PokemonCard pokemon={item} />}
                    keyExtractor={(item) => item.id.toString()}
                    numColumns={2}
                    contentContainerStyle={styles.listContent}
                    columnWrapperStyle={styles.columnWrapper}
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFF',
    },
    header: {
        paddingHorizontal: 20,
        paddingVertical: 10,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#333',
    },
    listContent: {
        paddingHorizontal: 10,
        paddingBottom: 20,
    },
    columnWrapper: {
        justifyContent: 'space-between',
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyText: {
        fontSize: 18,
        color: '#999',
    },
});
