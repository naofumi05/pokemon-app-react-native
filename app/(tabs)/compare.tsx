import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Dimensions, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BACKGROUND_COLORS } from '../../constants/Colors';
import { getAllPokemonLite, getPokemonDetails } from '../../services/pokeApi';

const { width } = Dimensions.get('window');

export default function CompareScreen() {
    const [p1, setP1] = useState<any>(null);
    const [p2, setP2] = useState<any>(null);
    const [loading1, setLoading1] = useState(false);
    const [loading2, setLoading2] = useState(false);
    const [search1, setSearch1] = useState('');
    const [search2, setSearch2] = useState('');
    const [allPokemonLite, setAllPokemonLite] = useState<any[]>([]);

    useEffect(() => {
        getAllPokemonLite().then(setAllPokemonLite);
    }, []);

    const handleSearch = async (slot: 1 | 2, query: string) => {
        if (!query) return;
        const setLoading = slot === 1 ? setLoading1 : setLoading2;
        const setPokemon = slot === 1 ? setP1 : setP2;

        setLoading(true);
        try {
            const cleanQuery = query.toLowerCase().trim();

            // Try to find exact match or partial match in local list first
            // This allows finding "char" -> "charmander" if we want smart selection,
            // but for now let's prioritize exact ID or Name, then first partial match.

            let targetId = cleanQuery;

            const exactMatch = allPokemonLite.find((p: any) => p.name === cleanQuery || p.url.split('/')[6] === cleanQuery);

            if (exactMatch) {
                targetId = exactMatch.url.split('/')[6];
            } else {
                // Try partial match
                const partialMatch = allPokemonLite.find((p: any) => p.name.includes(cleanQuery));
                if (partialMatch) {
                    targetId = partialMatch.url.split('/')[6];
                }
            }

            const data = await getPokemonDetails(targetId);
            setPokemon(data);
        } catch (error) {
            alert('Pokémon no encontrado');
        } finally {
            setLoading(false);
        }
    };

    const clearSlot = (slot: 1 | 2) => {
        if (slot === 1) {
            setP1(null);
            setSearch1('');
        } else {
            setP2(null);
            setSearch2('');
        }
    };

    const renderSlot = (slot: 1 | 2, pokemon: any, loading: boolean, search: string, setSearch: (t: string) => void) => {
        if (loading) {
            return (
                <View style={styles.slotContainer}>
                    <ActivityIndicator size="large" color="#EF5350" />
                </View>
            );
        }

        if (!pokemon) {
            return (
                <View style={styles.slotContainer}>
                    <Text style={styles.addText}>Agregar Pokémon {slot}</Text>
                    <View style={styles.searchContainer}>
                        <TextInput
                            style={styles.input}
                            placeholder="Nombre o ID"
                            value={search}
                            onChangeText={setSearch}
                            onSubmitEditing={() => handleSearch(slot, search)}
                        />
                        <TouchableOpacity onPress={() => handleSearch(slot, search)} style={styles.searchButton}>
                            <Ionicons name="search" size={20} color="#FFF" />
                        </TouchableOpacity>
                    </View>
                </View>
            );
        }

        const color = BACKGROUND_COLORS[pokemon.types[0].type.name] || '#A8A77A';

        return (
            <View style={[styles.slotContainer, { backgroundColor: color }]}>
                <TouchableOpacity onPress={() => clearSlot(slot)} style={styles.closeButton}>
                    <Ionicons name="close-circle" size={24} color="#FFF" />
                </TouchableOpacity>
                <Image
                    source={{ uri: pokemon.sprites.other['official-artwork'].front_default }}
                    style={styles.image}
                />
                <Text style={styles.name}>{pokemon.name}</Text>
                <View style={styles.types}>
                    {pokemon.types.map((t: any) => (
                        <Text key={t.type.name} style={styles.typeText}>{t.type.name}</Text>
                    ))}
                </View>
            </View>
        );
    };

    const renderStatComparison = () => {
        if (!p1 || !p2) return null;

        const stats = [
            { name: 'HP', key: 'hp' },
            { name: 'ATK', key: 'attack' },
            { name: 'DEF', key: 'defense' },
            { name: 'SATK', key: 'special-attack' },
            { name: 'SDEF', key: 'special-defense' },
            { name: 'SPD', key: 'speed' },
        ];

        return (
            <View style={styles.statsContainer}>
                {stats.map((stat) => {
                    const v1 = p1.stats.find((s: any) => s.stat.name === stat.key).base_stat;
                    const v2 = p2.stats.find((s: any) => s.stat.name === stat.key).base_stat;
                    const diff = v1 - v2;
                    const color1 = v1 > v2 ? '#4CAF50' : v1 < v2 ? '#F44336' : '#999';
                    const color2 = v2 > v1 ? '#4CAF50' : v2 < v1 ? '#F44336' : '#999';

                    return (
                        <View key={stat.key} style={styles.statRow}>
                            <Text style={styles.statLabel}>{stat.name}</Text>
                            <View style={styles.barRow}>
                                <Text style={[styles.valText, { color: color1 }]}>{v1}</Text>
                                <View style={styles.barContainer}>
                                    <View style={[styles.barLeft, { width: `${(v1 / 255) * 100}%`, backgroundColor: color1 }]} />
                                </View>
                            </View>
                            <View style={styles.barRow}>
                                <View style={[styles.barContainer, { alignItems: 'flex-end' }]}>
                                    <View style={[styles.barRight, { width: `${(v2 / 255) * 100}%`, backgroundColor: color2 }]} />
                                </View>
                                <Text style={[styles.valText, { color: color2 }]}>{v2}</Text>
                            </View>
                        </View>
                    );
                })}
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <Text style={styles.title}>Comparar</Text>

            <View style={styles.slotsRow}>
                {renderSlot(1, p1, loading1, search1, setSearch1)}
                {renderSlot(2, p2, loading2, search2, setSearch2)}
            </View>

            <ScrollView style={styles.content}>
                {renderStatComparison()}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFF',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        textAlign: 'center',
        marginVertical: 10,
        color: '#333',
    },
    slotsRow: {
        flexDirection: 'row',
        height: 200,
    },
    slotContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#EEE',
        margin: 5,
        borderRadius: 10,
        position: 'relative',
        backgroundColor: '#F8F8F8',
    },
    addText: {
        fontSize: 16,
        color: '#999',
        marginBottom: 10,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#CCC',
        borderRadius: 20,
        paddingHorizontal: 10,
        width: '90%',
        backgroundColor: '#FFF',
    },
    input: {
        flex: 1,
        paddingVertical: 8,
        color: '#333',
    },
    searchButton: {
        backgroundColor: '#EF5350',
        padding: 6,
        borderRadius: 15,
    },
    image: {
        width: 100,
        height: 100,
    },
    name: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#FFF',
        textTransform: 'capitalize',
        marginTop: 5,
        textShadowColor: 'rgba(0,0,0,0.3)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 2,
    },
    types: {
        flexDirection: 'row',
        gap: 5,
    },
    typeText: {
        color: 'rgba(255,255,255,0.9)',
        fontSize: 12,
        fontWeight: 'bold',
        textTransform: 'capitalize',
    },
    closeButton: {
        position: 'absolute',
        top: 5,
        right: 5,
        zIndex: 1,
    },
    content: {
        flex: 1,
        padding: 20,
    },
    statsContainer: {
        gap: 15,
        paddingBottom: 20,
    },
    statRow: {
        marginBottom: 10,
    },
    statLabel: {
        textAlign: 'center',
        fontWeight: 'bold',
        marginBottom: 5,
        color: '#666',
    },
    barRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        height: 20,
    },
    valText: {
        width: 30,
        fontWeight: 'bold',
        textAlign: 'center',
        fontSize: 12,
    },
    barContainer: {
        flex: 1,
        height: 10,
        backgroundColor: '#F0F0F0',
        borderRadius: 5,
        overflow: 'hidden',
    },
    barLeft: {
        height: '100%',
        borderRadius: 5,
    },
    barRight: {
        height: '100%',
        borderRadius: 5,
    },
});
