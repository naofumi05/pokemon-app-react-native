import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Dimensions, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { TypeBadge } from '../../components/TypeBadge';
import { BACKGROUND_COLORS } from '../../constants/Colors';
import { useFavorites } from '../../hooks/useFavorites';
import { getAbilityDetails, getEvolutionChain, getPokemonDetails, getPokemonEncounters, getPokemonSpecies } from '../../services/pokeApi';

const { width } = Dimensions.get('window');

const TABS = ['Info', 'Evoluciones', 'Crianza', 'Movimientos', 'Formas', 'Ubicaciones'];

export default function PokemonDetailScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const [pokemon, setPokemon] = useState<any>(null);
    const [species, setSpecies] = useState<any>(null);
    const [evolutionChain, setEvolutionChain] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('Info');
    const { isFavorite, toggleFavorite } = useFavorites();

    useEffect(() => {
        loadData();
    }, [id]);

    const loadData = async () => {
        setLoading(true);
        try {
            // Fetch Pokemon details first to get the correct species URL
            const pokeData = await getPokemonDetails(id as string);
            setPokemon(pokeData);

            // Extract species ID from the URL in pokemon details
            // pokeData.species.url format: https://pokeapi.co/api/v2/pokemon-species/6/
            const speciesId = pokeData.species.url.split('/')[6];
            const speciesData = await getPokemonSpecies(speciesId);
            setSpecies(speciesData);

            setEvolutionChain(null);
        } catch (error) {
            console.error(error);
            alert('Error cargando datos del Pokémon');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (activeTab === 'Evoluciones' && !evolutionChain && species) {
            loadEvolutionChain();
        }
    }, [activeTab, species]);

    const loadEvolutionChain = async () => {
        try {
            const chainData = await getEvolutionChain(species.evolution_chain.url);
            setEvolutionChain(chainData);
        } catch (error) {
            console.error(error);
        }
    };

    if (loading || !pokemon || !species) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#000" />
            </View>
        );
    }

    const mainType = pokemon.types[0].type.name;
    const color = BACKGROUND_COLORS[mainType] || '#A8A77A';
    const isFav = isFavorite(pokemon.id);

    const renderTabContent = () => {
        switch (activeTab) {
            case 'Info':
                return <InfoTab pokemon={pokemon} species={species} />;
            case 'Evoluciones':
                return <EvolutionsTab chain={evolutionChain} pokemon={pokemon} onSelect={(newId) => router.push(`/pokemon/${newId}`)} />;
            case 'Crianza':
                return <BreedingTab pokemon={pokemon} species={species} />;
            case 'Movimientos':
                return <MovesTab pokemon={pokemon} />;
            case 'Formas':
                return <FormsTab species={species} currentId={pokemon.id} onSelect={(newId) => router.push(`/pokemon/${newId}`)} />;
            case 'Ubicaciones':
                return <LocationsTab id={pokemon.id} />;
            default:
                return (
                    <View style={styles.tabPlaceholder}>
                        <Text>Contenido para {activeTab} próximamente...</Text>
                    </View>
                );
        }
    };

    return (
        <View style={styles.container}>
            <Stack.Screen options={{
                headerShown: false,
                headerTransparent: true,
            }} />

            <LinearGradient colors={[color, '#FFF']} style={styles.headerBackground} />

            <View style={styles.headerActions}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={28} color="#FFF" />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => toggleFavorite(pokemon.id)} style={styles.favButton}>
                    <Ionicons name={isFav ? "heart" : "heart-outline"} size={28} color={isFav ? "#FF5733" : "#FFF"} />
                </TouchableOpacity>
            </View>

            <View style={styles.headerContent}>
                <Image
                    source={{ uri: pokemon.sprites.other['official-artwork'].front_default }}
                    style={styles.image}
                />
                <Text style={styles.name}>{pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)}</Text>
                <Text style={styles.number}>#{String(pokemon.id).padStart(3, '0')}</Text>

                <View style={styles.typesRow}>
                    {pokemon.types.map((t: any) => (
                        <TypeBadge key={t.type.name} type={t.type.name} size="large" />
                    ))}
                </View>
            </View>

            <View style={styles.tabsContainer}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsScroll}>
                    {TABS.map((tab) => (
                        <TouchableOpacity
                            key={tab}
                            style={[styles.tab, activeTab === tab && styles.activeTab, { borderBottomColor: color }]}
                            onPress={() => setActiveTab(tab)}
                        >
                            <Text style={[styles.tabText, activeTab === tab && { color: color, fontWeight: 'bold' }]}>{tab}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            <ScrollView style={styles.contentContainer}>
                {renderTabContent()}
            </ScrollView>
        </View>
    );
}

const InfoTab = ({ pokemon, species }: { pokemon: any, species: any }) => {
    const flavorText = species.flavor_text_entries.find((entry: any) => entry.language.name === 'es')?.flavor_text.replace(/\n/g, ' ') || species.flavor_text_entries.find((entry: any) => entry.language.name === 'en')?.flavor_text.replace(/\n/g, ' ') || '';

    return (
        <Animated.View entering={FadeInDown.delay(200)} style={styles.infoContainer}>
            <Text style={styles.description}>{flavorText}</Text>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Estadísticas Base</Text>
                {pokemon.stats.map((stat: any) => (
                    <View key={stat.stat.name} style={styles.statRow}>
                        <Text style={styles.statName}>{formatStatName(stat.stat.name)}</Text>
                        <Text style={styles.statValue}>{stat.base_stat}</Text>
                        <View style={styles.statBarContainer}>
                            <View style={[styles.statBar, { width: `${Math.min((stat.base_stat / 255) * 100, 100)}%`, backgroundColor: getStatColor(stat.base_stat) }]} />
                        </View>
                    </View>
                ))}
            </View>

            <View style={styles.row}>
                <View style={styles.infoBox}>
                    <Text style={styles.infoLabel}>Altura</Text>
                    <Text style={styles.infoValue}>{pokemon.height / 10} m</Text>
                </View>
                <View style={styles.infoBox}>
                    <Text style={styles.infoLabel}>Peso</Text>
                    <Text style={styles.infoValue}>{pokemon.weight / 10} kg</Text>
                </View>
            </View>
        </Animated.View>
    );
};

const EvolutionsTab = ({ chain, pokemon, onSelect }: { chain: any, pokemon: any, onSelect: (id: number) => void }) => {
    const [nextEvolution, setNextEvolution] = useState<any>(null);
    const [prevEvolution, setPrevEvolution] = useState<any>(null);

    useEffect(() => {
        if (!chain || !pokemon) return;

        const findEvolutions = async () => {
            let next: any = null;
            let prev: any = null;

            const traverse = (node: any, parent: any = null) => {
                const id = parseInt(node.species.url.split('/')[6]);
                if (id === pokemon.id) {
                    // Found current
                    if (node.evolves_to.length > 0) {
                        next = node.evolves_to[0]; // Take first evolution option
                    }
                    prev = parent;
                    return;
                }
                for (const child of node.evolves_to) {
                    traverse(child, node);
                    if (next || prev) return; // Stop if found
                }
            };

            traverse(chain.chain);

            if (next) {
                const nextId = parseInt(next.species.url.split('/')[6]);
                const details = await getPokemonDetails(nextId);
                setNextEvolution(details);
                setPrevEvolution(null);
            } else if (prev) {
                const prevId = parseInt(prev.species.url.split('/')[6]);
                const details = await getPokemonDetails(prevId);
                setPrevEvolution(details);
                setNextEvolution(null);
            } else {
                setNextEvolution(null);
                setPrevEvolution(null);
            }
        };

        findEvolutions();
    }, [chain, pokemon]);

    if (!chain) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color="#EF5350" />
            </View>
        );
    }

    const renderEvolutionNode = (node: any) => {
        const id = parseInt(node.species.url.split('/')[6]);
        const isCurrent = id === pokemon.id;
        const image = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;

        return (
            <View key={id} style={styles.evolutionNode}>
                <TouchableOpacity onPress={() => onSelect(id)} style={[styles.evolutionCard, isCurrent && styles.currentEvolution]}>
                    <Image source={{ uri: image }} style={styles.evolutionImage} />
                    <Text style={[styles.evolutionName, isCurrent && styles.currentEvolutionText]}>
                        {node.species.name.charAt(0).toUpperCase() + node.species.name.slice(1)}
                    </Text>
                </TouchableOpacity>

                {node.evolves_to.length > 0 && (
                    <View style={styles.evolutionArrowContainer}>
                        <Ionicons name="arrow-down" size={24} color="#CCC" />
                        <View style={styles.nextEvolutions}>
                            {node.evolves_to.map((child: any) => renderEvolutionNode(child))}
                        </View>
                    </View>
                )}
            </View>
        );
    };

    const comparisonPokemon = nextEvolution || prevEvolution;
    const isNext = !!nextEvolution;

    return (
        <View style={styles.evolutionsContainer}>
            <Text style={styles.sectionTitle}>Cadena Evolutiva</Text>
            <View style={styles.chainContainer}>
                {renderEvolutionNode(chain.chain)}
            </View>

            {comparisonPokemon && (
                <View style={styles.comparisonContainer}>
                    <Text style={styles.sectionTitle}>Comparación de Stats</Text>
                    <Text style={styles.comparisonSubtitle}>
                        {isNext
                            ? `${pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)} vs ${comparisonPokemon.name.charAt(0).toUpperCase() + comparisonPokemon.name.slice(1)}`
                            : `${comparisonPokemon.name.charAt(0).toUpperCase() + comparisonPokemon.name.slice(1)} vs ${pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)}`
                        }
                    </Text>

                    {pokemon.stats.map((stat: any, index: number) => {
                        const currentStat = stat.base_stat;
                        const otherStat = comparisonPokemon.stats[index].base_stat;

                        // If showing Next: Next - Current
                        // If showing Prev: Current - Prev (Show improvement of current over prev)
                        const diff = isNext ? otherStat - currentStat : currentStat - otherStat;

                        const color = diff > 0 ? '#4CAF50' : diff < 0 ? '#F44336' : '#999';
                        const icon = diff > 0 ? 'arrow-up' : diff < 0 ? 'arrow-down' : 'remove';

                        return (
                            <View key={stat.stat.name} style={styles.statRow}>
                                <Text style={styles.statName}>{formatStatName(stat.stat.name)}</Text>
                                <View style={styles.comparisonValues}>
                                    <Text style={styles.statValue}>{isNext ? currentStat : otherStat}</Text>
                                    <Ionicons name="arrow-forward" size={16} color="#999" />
                                    <Text style={styles.statValue}>{isNext ? otherStat : currentStat}</Text>
                                </View>
                                <View style={[styles.diffBadge, { backgroundColor: color }]}>
                                    <Ionicons name={icon} size={12} color="#FFF" />
                                    <Text style={styles.diffText}>{Math.abs(diff)}</Text>
                                </View>
                            </View>
                        );
                    })}
                </View>
            )}
        </View>
    );
};

const BreedingTab = ({ pokemon, species }: { pokemon: any, species: any }) => {
    const genderRate = species.gender_rate;
    const femaleRate = genderRate === -1 ? 0 : (genderRate / 8) * 100;
    const maleRate = genderRate === -1 ? 0 : 100 - femaleRate;

    return (
        <Animated.View entering={FadeInDown.delay(200)} style={styles.infoContainer}>
            <Text style={styles.sectionTitle}>Crianza</Text>

            <View style={styles.row}>
                <View style={styles.infoBox}>
                    <Text style={styles.infoLabel}>Grupos Huevo</Text>
                    <Text style={styles.infoValue}>
                        {species.egg_groups.map((g: any) => g.name).join(', ')}
                    </Text>
                </View>
                <View style={styles.infoBox}>
                    <Text style={styles.infoLabel}>Pasos Eclosión</Text>
                    <Text style={styles.infoValue}>{(species.hatch_counter + 1) * 255}</Text>
                </View>
            </View>

            <View style={styles.section}>
                <Text style={styles.subTitle}>Ratio de Género</Text>
                {genderRate === -1 ? (
                    <Text style={styles.genderText}>Sin Género</Text>
                ) : (
                    <View style={styles.genderBar}>
                        <View style={[styles.genderSegment, { flex: maleRate, backgroundColor: '#6390F0' }]}>
                            <Text style={styles.genderLabel}>{maleRate}% ♂</Text>
                        </View>
                        <View style={[styles.genderSegment, { flex: femaleRate, backgroundColor: '#F95587' }]}>
                            <Text style={styles.genderLabel}>{femaleRate}% ♀</Text>
                        </View>
                    </View>
                )}
            </View>

            <Text style={styles.sectionTitle}>Características</Text>
            <View style={styles.row}>
                <View style={styles.infoBox}>
                    <Text style={styles.infoLabel}>Tasa Crecimiento</Text>
                    <Text style={styles.infoValue}>{species.growth_rate.name}</Text>
                </View>
                <View style={styles.infoBox}>
                    <Text style={styles.infoLabel}>Felicidad Base</Text>
                    <Text style={styles.infoValue}>{species.base_happiness}</Text>
                </View>
            </View>
            <View style={styles.row}>
                <View style={styles.infoBox}>
                    <Text style={styles.infoLabel}>Tasa Captura</Text>
                    <Text style={styles.infoValue}>{species.capture_rate}</Text>
                </View>
                <View style={styles.infoBox}>
                    <Text style={styles.infoLabel}>Exp. Base</Text>
                    <Text style={styles.infoValue}>{pokemon.base_experience}</Text>
                </View>
            </View>
        </Animated.View>
    );
};

const MovesTab = ({ pokemon }: { pokemon: any }) => {
    const [abilities, setAbilities] = useState<any[]>([]);

    useEffect(() => {
        const loadAbilities = async () => {
            const details = await Promise.all(
                pokemon.abilities.map(async (a: any) => {
                    const data = await getAbilityDetails(a.ability.url);
                    return {
                        ...a,
                        description: data.effect_entries.find((e: any) => e.language.name === 'en')?.short_effect || 'No description available.'
                    };
                })
            );
            setAbilities(details);
        };
        loadAbilities();
    }, [pokemon]);

    return (
        <Animated.View entering={FadeInDown.delay(200)} style={styles.infoContainer}>
            <Text style={styles.sectionTitle}>Habilidades</Text>
            {abilities.map((item: any) => (
                <View key={item.ability.name} style={styles.abilityCard}>
                    <View style={styles.abilityHeader}>
                        <Text style={styles.abilityName}>{item.ability.name.replace('-', ' ')}</Text>
                        {item.is_hidden && <Text style={styles.hiddenAbility}>Oculta</Text>}
                    </View>
                    <Text style={styles.abilityDesc}>{item.description}</Text>
                </View>
            ))}

            <Text style={styles.sectionTitle}>Movimientos (Nivel)</Text>
            {pokemon.moves
                .filter((m: any) => m.version_group_details[0].move_learn_method.name === 'level-up')
                .sort((a: any, b: any) => a.version_group_details[0].level_learned_at - b.version_group_details[0].level_learned_at)
                .map((move: any) => (
                    <View key={move.move.name} style={styles.moveRow}>
                        <Text style={styles.moveLevel}>Lv. {move.version_group_details[0].level_learned_at}</Text>
                        <Text style={styles.moveName}>{move.move.name.replace('-', ' ')}</Text>
                    </View>
                ))}
        </Animated.View>
    );
};

const FormsTab = ({ species, currentId, onSelect }: { species: any, currentId: number, onSelect: (id: number) => void }) => {
    const [forms, setForms] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadForms = async () => {
            setLoading(true);
            try {
                const varieties = await Promise.all(
                    species.varieties.map(async (v: any) => {
                        const id = v.pokemon.url.split('/')[6];
                        // If it's the current one, we might already have data, but for simplicity fetch basic info
                        // We need sprites, so we fetch details
                        const details = await getPokemonDetails(id);
                        return {
                            id: parseInt(id),
                            name: v.pokemon.name,
                            isDefault: v.is_default,
                            sprite: details.sprites.other['official-artwork'].front_default || details.sprites.front_default,
                            types: details.types.map((t: any) => t.type.name),
                        };
                    })
                );
                setForms(varieties);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        loadForms();
    }, [species]);

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color="#000" />
            </View>
        );
    }

    return (
        <Animated.View entering={FadeInDown.delay(200)} style={styles.infoContainer}>
            <Text style={styles.sectionTitle}>Formas Alternativas</Text>
            <View style={styles.formsGrid}>
                {forms.map((form) => (
                    <TouchableOpacity
                        key={form.id}
                        style={[styles.formCard, form.id === currentId && styles.activeFormCard]}
                        onPress={() => onSelect(form.id)}
                    >
                        <Image source={{ uri: form.sprite }} style={styles.formImage} />
                        <Text style={styles.formName}>{form.name.replace(species.name, '').replace(/-/g, ' ').trim() || 'Normal'}</Text>
                        <View style={styles.miniTypeRow}>
                            {form.types.map((t: string) => (
                                <View key={t} style={[styles.miniTypeDot, { backgroundColor: BACKGROUND_COLORS[t] || '#999' }]} />
                            ))}
                        </View>
                    </TouchableOpacity>
                ))}
            </View>
        </Animated.View>
    );
};

const LocationsTab = ({ id }: { id: number }) => {
    const [encounters, setEncounters] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadEncounters = async () => {
            setLoading(true);
            try {
                const data = await getPokemonEncounters(id);
                // Group by location area
                const formatted = data.map((item: any) => ({
                    area: item.location_area.name.replace(/-/g, ' '),
                    versions: item.version_details.map((v: any) => v.version.name).join(', ')
                }));
                setEncounters(formatted);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        loadEncounters();
    }, [id]);

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color="#000" />
            </View>
        );
    }

    if (encounters.length === 0) {
        return (
            <View style={styles.infoContainer}>
                <Text style={styles.emptyText}>No se encontraron ubicaciones.</Text>
            </View>
        );
    }

    return (
        <Animated.View entering={FadeInDown.delay(200)} style={styles.infoContainer}>
            <Text style={styles.sectionTitle}>Ubicaciones</Text>
            {encounters.map((loc, index) => (
                <View key={index} style={styles.locationCard}>
                    <Ionicons name="map" size={20} color="#666" style={styles.locationIcon} />
                    <View style={styles.locationInfo}>
                        <Text style={styles.locationName}>{loc.area}</Text>
                        <Text style={styles.locationVersions}>Juegos: {loc.versions}</Text>
                    </View>
                </View>
            ))}
        </Animated.View>
    );
};

const formatStatName = (name: string) => {
    switch (name) {
        case 'hp': return 'HP';
        case 'attack': return 'ATK';
        case 'defense': return 'DEF';
        case 'special-attack': return 'SATK';
        case 'special-defense': return 'SDEF';
        case 'speed': return 'SPD';
        default: return name.toUpperCase();
    }
};

const getStatColor = (value: number) => {
    if (value < 50) return '#F34444';
    if (value < 100) return '#FFDD57';
    return '#00D68F';
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFF',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    headerBackground: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 300,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    headerActions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: 50,
        zIndex: 10,
    },
    backButton: {
        padding: 5,
    },
    favButton: {
        padding: 5,
    },
    headerContent: {
        alignItems: 'center',
        paddingTop: 10,
        paddingBottom: 20,
    },
    image: {
        width: 200,
        height: 200,
        marginBottom: 10,
    },
    name: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 5,
    },
    number: {
        fontSize: 18,
        color: '#666',
        marginBottom: 10,
    },
    typesRow: {
        flexDirection: 'row',
    },
    tabsContainer: {
        borderBottomWidth: 1,
        borderBottomColor: '#EEE',
        marginTop: 10,
    },
    tabsScroll: {
        paddingHorizontal: 20,
    },
    tab: {
        paddingVertical: 15,
        marginRight: 20,
        borderBottomWidth: 3,
        borderBottomColor: 'transparent',
    },
    activeTab: {
        // borderBottomColor set dynamically
    },
    tabText: {
        fontSize: 16,
        color: '#999',
    },
    contentContainer: {
        flex: 1,
    },
    tabPlaceholder: {
        padding: 20,
        alignItems: 'center',
    },
    infoContainer: {
        padding: 20,
    },
    description: {
        fontSize: 16,
        color: '#666',
        lineHeight: 24,
        marginBottom: 20,
    },
    section: {
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 15,
        color: '#333',
    },
    statRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    statName: {
        width: 50,
        fontSize: 14,
        fontWeight: 'bold',
        color: '#666',
    },
    statValue: {
        width: 30,
        fontSize: 14,
        color: '#333',
        textAlign: 'right',
        marginRight: 10,
    },
    statBarContainer: {
        flex: 1,
        height: 8,
        backgroundColor: '#F0F0F0',
        borderRadius: 4,
        overflow: 'hidden',
    },
    statBar: {
        height: '100%',
        borderRadius: 4,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-around',
    },
    infoBox: {
        alignItems: 'center',
        backgroundColor: '#F8F8F8',
        padding: 15,
        borderRadius: 10,
        width: '45%',
    },
    infoLabel: {
        color: '#999',
        marginBottom: 5,
    },
    infoValue: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
    },
    evolutionsContainer: {
        padding: 20,
        alignItems: 'center',
    },
    chainContainer: {
        alignItems: 'center',
        width: '100%',
    },
    evolutionNode: {
        alignItems: 'center',
        marginBottom: 20,
    },
    evolutionCard: {
        alignItems: 'center',
        padding: 10,
        borderRadius: 15,
        backgroundColor: '#F8F8F8',
        minWidth: 100,
    },
    currentEvolution: {
        backgroundColor: '#E8F0FE',
        borderWidth: 1,
        borderColor: '#4A90DA',
    },
    evolutionImage: {
        width: 80,
        height: 80,
        marginBottom: 5,
    },
    evolutionName: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#666',
    },
    currentEvolutionText: {
        color: '#4A90DA',
    },
    evolutionArrowContainer: {
        alignItems: 'center',
        marginTop: 10,
    },
    nextEvolutions: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        marginTop: 10,
        gap: 20,
    },
    subTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 10,
        color: '#666',
    },
    genderBar: {
        flexDirection: 'row',
        height: 30,
        borderRadius: 15,
        overflow: 'hidden',
        marginBottom: 20,
    },
    genderSegment: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    genderLabel: {
        color: '#FFF',
        fontWeight: 'bold',
        fontSize: 12,
    },
    genderText: {
        fontSize: 16,
        color: '#666',
        marginBottom: 20,
    },
    abilityCard: {
        backgroundColor: '#F8F8F8',
        padding: 15,
        borderRadius: 10,
        marginBottom: 10,
    },
    abilityHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 5,
    },
    abilityName: {
        fontSize: 16,
        fontWeight: 'bold',
        textTransform: 'capitalize',
        color: '#333',
    },
    hiddenAbility: {
        fontSize: 12,
        color: '#999',
        fontStyle: 'italic',
    },
    abilityDesc: {
        fontSize: 14,
        color: '#666',
        lineHeight: 20,
    },
    moveRow: {
        flexDirection: 'row',
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    moveLevel: {
        width: 60,
        fontWeight: 'bold',
        color: '#999',
    },
    moveName: {
        fontSize: 16,
        textTransform: 'capitalize',
        color: '#333',
    },
    comparisonContainer: {
        marginTop: 30,
        width: '100%',
        padding: 10,
        backgroundColor: '#F8F8F8',
        borderRadius: 15,
    },
    comparisonSubtitle: {
        fontSize: 14,
        color: '#666',
        marginBottom: 15,
        textAlign: 'center',
        fontStyle: 'italic',
    },
    comparisonValues: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        flex: 1,
        justifyContent: 'center',
    },
    diffBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        minWidth: 50,
        justifyContent: 'center',
        gap: 4,
    },
    diffText: {
        color: '#FFF',
        fontWeight: 'bold',
        fontSize: 12,
    },
    formsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 15,
        justifyContent: 'center',
    },
    formCard: {
        width: '45%',
        backgroundColor: '#F8F8F8',
        borderRadius: 15,
        padding: 10,
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'transparent',
    },
    activeFormCard: {
        borderColor: '#4A90DA',
        backgroundColor: '#E8F0FE',
    },
    formImage: {
        width: 80,
        height: 80,
        marginBottom: 5,
    },
    formName: {
        fontSize: 14,
        fontWeight: 'bold',
        textTransform: 'capitalize',
        color: '#333',
        textAlign: 'center',
        marginBottom: 5,
    },
    miniTypeRow: {
        flexDirection: 'row',
        gap: 4,
    },
    miniTypeDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    locationCard: {
        flexDirection: 'row',
        backgroundColor: '#F8F8F8',
        padding: 15,
        borderRadius: 10,
        marginBottom: 10,
        alignItems: 'center',
    },
    locationIcon: {
        marginRight: 15,
    },
    locationInfo: {
        flex: 1,
    },
    locationName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
        textTransform: 'capitalize',
        marginBottom: 4,
    },
    locationVersions: {
        fontSize: 12,
        color: '#666',
        textTransform: 'capitalize',
    },
    emptyText: {
        textAlign: 'center',
        color: '#999',
        fontSize: 16,
        marginTop: 20,
    },
});
