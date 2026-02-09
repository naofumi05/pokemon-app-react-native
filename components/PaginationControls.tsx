import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface PaginationControlsProps {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
}

export const PaginationControls: React.FC<PaginationControlsProps> = ({ currentPage, totalPages, onPageChange }) => {
    const getVisiblePages = () => {
        const delta = 1;
        const range = [];
        for (let i = Math.max(2, currentPage - delta); i <= Math.min(totalPages - 1, currentPage + delta); i++) {
            range.push(i);
        }

        if (currentPage - delta > 2) {
            range.unshift('...');
        }
        if (currentPage + delta < totalPages - 1) {
            range.push('...');
        }

        range.unshift(1);
        if (totalPages > 1) {
            range.push(totalPages);
        }

        return range;
    };

    return (
        <View style={styles.container}>
            <TouchableOpacity
                style={[styles.button, currentPage === 1 && styles.disabledButton]}
                onPress={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
            >
                <Ionicons name="chevron-back" size={20} color={currentPage === 1 ? '#CCC' : '#FFF'} />
            </TouchableOpacity>

            <View style={styles.pagesContainer}>
                {getVisiblePages().map((page, index) => (
                    <TouchableOpacity
                        key={index}
                        style={[styles.pageButton, page === currentPage && styles.activePageButton]}
                        onPress={() => typeof page === 'number' && onPageChange(page)}
                        disabled={typeof page !== 'number'}
                    >
                        <Text style={[styles.pageText, page === currentPage && styles.activePageText]}>{page}</Text>
                    </TouchableOpacity>
                ))}
            </View>

            <TouchableOpacity
                style={[styles.button, currentPage === totalPages && styles.disabledButton]}
                onPress={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
            >
                <Ionicons name="chevron-forward" size={20} color={currentPage === totalPages ? '#CCC' : '#FFF'} />
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 20,
        gap: 10,
    },
    button: {
        padding: 10,
        borderRadius: 20,
        backgroundColor: '#EF5350',
        elevation: 2,
    },
    disabledButton: {
        backgroundColor: '#F0F0F0',
        elevation: 0,
    },
    pagesContainer: {
        flexDirection: 'row',
        gap: 5,
        backgroundColor: '#FFF',
        padding: 5,
        borderRadius: 25,
        elevation: 2,
    },
    pageButton: {
        width: 36,
        height: 36,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 18,
        backgroundColor: 'transparent',
    },
    activePageButton: {
        backgroundColor: '#EF5350',
    },
    pageText: {
        fontSize: 14,
        color: '#666',
        fontWeight: '600',
    },
    activePageText: {
        color: '#FFF',
        fontWeight: 'bold',
    },
});
