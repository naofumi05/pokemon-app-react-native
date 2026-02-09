import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Link } from 'expo-router';
import React, { useEffect } from 'react';
import { Dimensions, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
    interpolate,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withRepeat,
    withSequence,
    withSpring,
    withTiming
} from 'react-native-reanimated';
import { TYPE_GRADIENTS, TYPE_ICONS } from '../constants/Colors';
import { PokemonBasic } from '../services/pokeApi';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 40) / 2 - 10;
const CARD_HEIGHT = CARD_WIDTH * (10 / 7); // 7:10 aspect ratio

interface PokemonCardProps {
    pokemon: PokemonBasic;
    index: number;
}

export const PokemonCard: React.FC<PokemonCardProps> = ({ pokemon, index }) => {
    const scale = useSharedValue(0);
    const pressScale = useSharedValue(1);
    const shimmer = useSharedValue(-1);

    const mainType = pokemon.types[0];
    const gradientColors = TYPE_GRADIENTS[mainType] || ['#A8A77A', '#C6C6A7'];
    const iconName = TYPE_ICONS[mainType] || 'ellipse-outline';

    useEffect(() => {
        // Staggered entry animation
        scale.value = withDelay(index * 100, withSpring(1, { damping: 15 }));

        // Continuous shimmer effect
        shimmer.value = withRepeat(
            withSequence(
                withTiming(2, { duration: 1500 }),
                withDelay(2000, withTiming(-1, { duration: 0 }))
            ),
            -1,
            false
        );
    }, []);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value * pressScale.value }],
    }));

    const shimmerStyle = useAnimatedStyle(() => ({
        transform: [{
            translateX: interpolate(shimmer.value, [-1, 2], [-CARD_WIDTH, CARD_WIDTH * 2])
        }],
        opacity: interpolate(shimmer.value, [-1, 0, 1, 2], [0, 0.3, 0.3, 0])
    }));

    const handlePressIn = () => {
        pressScale.value = withSpring(1.05);
    };

    const handlePressOut = () => {
        pressScale.value = withSpring(1);
    };

    return (
        <Link href={`/pokemon/${pokemon.id}`} asChild>
            <TouchableOpacity
                activeOpacity={1}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
            >
                <Animated.View style={[styles.cardContainer, animatedStyle]}>
                    <LinearGradient
                        colors={gradientColors}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.cardGradient}
                    >
                        {/* Header */}
                        <View style={styles.header}>
                            <View style={styles.typeHeader}>
                                <Ionicons name={iconName as any} size={12} color="#FFF" />
                                <Text style={styles.typeHeaderText}>{mainType.toUpperCase()}</Text>
                            </View>
                            <Text style={styles.hpText}>HP {pokemon.hp}</Text>
                        </View>

                        {/* Image Area */}
                        <View style={styles.imageContainer}>
                            <Image
                                source={{ uri: pokemon.sprite }}
                                style={styles.image}
                                resizeMode="contain"
                            />
                        </View>

                        {/* Info Area */}
                        <View style={styles.infoContainer}>
                            <View style={styles.nameRow}>
                                <Text style={styles.name}>{pokemon.name}</Text>
                                <Text style={styles.number}>#{String(pokemon.id).padStart(3, '0')}</Text>
                            </View>

                            <View style={styles.badgesRow}>
                                {pokemon.types.map(t => (
                                    <View key={t} style={styles.miniBadge}>
                                        <Ionicons name={TYPE_ICONS[t] as any} size={10} color="#FFF" />
                                    </View>
                                ))}
                            </View>
                        </View>

                        {/* Holographic Shimmer Overlay */}
                        <Animated.View style={[styles.shimmerOverlay, shimmerStyle]}>
                            <LinearGradient
                                colors={['transparent', 'rgba(255,255,255,0.4)', 'transparent']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={styles.shimmerGradient}
                            />
                        </Animated.View>

                        {/* Border Shine */}
                        <View style={styles.borderShine} />

                    </LinearGradient>
                </Animated.View>
            </TouchableOpacity>
        </Link>
    );
};

const styles = StyleSheet.create({
    cardContainer: {
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        marginBottom: 20,
        borderRadius: 12,
        elevation: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
    },
    cardGradient: {
        flex: 1,
        borderRadius: 12,
        padding: 8,
        borderWidth: 4,
        borderColor: '#FCEDA3', // Gold/Yellow border typical of cards
        overflow: 'hidden',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 5,
    },
    typeHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    typeHeaderText: {
        color: '#FFF',
        fontSize: 10,
        fontWeight: 'bold',
    },
    hpText: {
        color: '#FFF',
        fontSize: 12,
        fontWeight: 'bold',
    },
    imageContainer: {
        flex: 1,
        backgroundColor: 'rgba(255,255,255,0.3)',
        borderRadius: 4,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.5)',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    image: {
        width: '90%',
        height: '90%',
    },
    infoContainer: {
        backgroundColor: 'rgba(0,0,0,0.1)',
        borderRadius: 4,
        padding: 4,
    },
    nameRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    name: {
        color: '#FFF',
        fontSize: 12,
        fontWeight: 'bold',
        textTransform: 'capitalize',
        textShadowColor: 'rgba(0,0,0,0.5)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 1,
        flex: 1,
    },
    number: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 10,
        fontWeight: 'bold',
    },
    badgesRow: {
        flexDirection: 'row',
        gap: 4,
        justifyContent: 'flex-end',
    },
    miniBadge: {
        width: 16,
        height: 16,
        borderRadius: 8,
        backgroundColor: 'rgba(255,255,255,0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    shimmerOverlay: {
        ...StyleSheet.absoluteFillObject,
        zIndex: 10,
        transform: [{ skewX: '-20deg' }],
    },
    shimmerGradient: {
        flex: 1,
        width: '100%',
    },
    borderShine: {
        ...StyleSheet.absoluteFillObject,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.5)',
        zIndex: 20,
    },
});
