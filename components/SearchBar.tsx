import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';

interface SearchBarProps {
    value: string;
    onChangeText: (text: string) => void;
    onSearch: () => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({ value, onChangeText, onSearch }) => {
    return (
        <View style={styles.container}>
            <Ionicons name="search" size={20} color="#EF5350" style={styles.icon} />
            <TextInput
                style={styles.input}
                placeholder="Buscar Pokémon..."
                placeholderTextColor="#999"
                value={value}
                onChangeText={onChangeText}
                onSubmitEditing={onSearch}
                returnKeyType="search"
            />
            {value.length > 0 && (
                <TouchableOpacity onPress={() => onChangeText('')}>
                    <Ionicons name="close-circle" size={20} color="#999" />
                </TouchableOpacity>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF',
        borderRadius: 25,
        paddingHorizontal: 20,
        paddingVertical: 12,
        marginHorizontal: 20,
        marginVertical: 10,
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    icon: {
        marginRight: 10,
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: '#333',
    },
});
