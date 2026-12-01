import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import AppButton from './AppButton';
import { colors } from '../theme';

interface AttachmentFieldProps {
    label: string;
    /** Contenido a mostrar cuando ya hay un valor (foto, lugar, contacto). null = vacío. */
    filled: ReactNode | null;
    onClear: () => void;
    /** Acciones para obtener el valor (se muestran mientras está vacío). */
    children: ReactNode;
}

export default function AttachmentField({
    label,
    filled,
    onClear,
    children,
}: AttachmentFieldProps) {
    return (
        <View style={styles.container}>
            <Text style={styles.label}>{label}</Text>

            {filled ? (
                <View style={styles.filled}>
                    {filled}
                    <AppButton title="Quitar" variant="text" onPress={onClear} />
                </View>
            ) : (
                children
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: 8,
    },
    label: {
        fontSize: 14,
        color: colors.textMuted,
    },
    filled: {
        gap: 4,
        padding: 12,
        borderRadius: 8,
        backgroundColor: colors.surface,
    },
});
