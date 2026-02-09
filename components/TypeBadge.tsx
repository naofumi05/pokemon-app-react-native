import React from 'react';
import { Text, View } from 'react-native';
import { TYPE_COLORS } from '../constants/Colors';

interface TypeBadgeProps {
    type: string;
    size?: 'small' | 'medium' | 'large';
}

export const TypeBadge: React.FC<TypeBadgeProps> = ({ type, size = 'medium' }) => {
    const backgroundColor = TYPE_COLORS[type] || '#A8A77A';

    const containerStyle = {
        paddingHorizontal: size === 'small' ? 8 : size === 'large' ? 20 : 12,
        paddingVertical: size === 'small' ? 4 : size === 'large' ? 8 : 6,
        borderRadius: 20,
        backgroundColor,
        marginRight: 5,
    };

    const textStyle = {
        color: '#FFF',
        fontWeight: 'bold' as 'bold',
        fontSize: size === 'small' ? 10 : size === 'large' ? 16 : 12,
        textTransform: 'capitalize' as 'capitalize',
    };

    return (
        <View style={containerStyle}>
            <Text style={textStyle}>{type}</Text>
        </View>
    );
};
