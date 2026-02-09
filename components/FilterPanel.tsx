import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { TYPE_COLORS, TYPE_ICONS } from '../constants/Colors';

interface FilterPanelProps {
    activeTypes: string[];
    onToggleType: (type: string) => void;
    onClear: () => void;
}

const TYPES = Object.keys(TYPE_COLORS);

export const FilterPanel: React.FC<FilterPanelProps> = ({ activeTypes, onToggleType, onClear }) => {
    return (
        <View style={styles.container}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                <TouchableOpacity
                    style={[
                        styles.filterChip,
                        activeTypes.length === 0 && styles.activeChip,
                        { backgroundColor: activeTypes.length === 0 ? '#EF5350' : '#FFF' }
                    ]}
                    onPress={onClear}
                >
                    <Text style={[styles.chipText, activeTypes.length === 0 && styles.activeChipText]}>Todos</Text>
                </TouchableOpacity>

                {TYPES.map((type) => {
                    const isActive = activeTypes.includes(type);
                    return (
                        <TouchableOpacity
                            key={type}
                            style={[
                                styles.filterChip,
                                isActive && styles.activeChip,
                                { backgroundColor: isActive ? TYPE_COLORS[type] : '#FFF' }
                            ]}
                            onPress={() => onToggleType(type)}
                        >
                            <View style={styles.chipContent}>
                                {isActive && <Ionicons name="checkmark" size={14} color="#FFF" style={{ marginRight: 4 }} />}
                                <Ionicons
                                    name={TYPE_ICONS[type] as any}
                                    size={14}
                                    color={isActive ? '#FFF' : TYPE_COLORS[type]}
                                    style={{ marginRight: 4 }}
                                />
                                <Text style={[styles.chipText, isActive && styles.activeChipText, !isActive && { color: TYPE_COLORS[type] }]}>
                                    {type.charAt(0).toUpperCase() + type.slice(1)}
                                </Text>
                            </View>
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        paddingVertical: 10,
    },
    scrollContent: {
        paddingHorizontal: 20,
        gap: 10,
    },
    filterChip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#EEE',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 1,
    },
    activeChip: {
        borderColor: 'transparent',
        elevation: 4,
    },
    chipContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    chipText: {
        color: '#666',
        fontWeight: '600',
    },
    activeChipText: {
        color: '#FFF',
        fontWeight: 'bold',
    },
});
