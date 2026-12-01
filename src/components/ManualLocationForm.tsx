import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import AppButton from './AppButton';
import FormInput from './FormInput';
import { TaskLocation } from '../types/task';
import { buildManualLocation } from '../utils/manualEntry';
import { colors } from '../theme';

interface ManualLocationFormProps {
    onSubmit: (location: TaskLocation) => void;
    onCancel: () => void;
}

/** Fallback de ubicación denegada: ingresar la dirección a mano. */
export default function ManualLocationForm({ onSubmit, onCancel }: ManualLocationFormProps) {
    const [address, setAddress] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = () => {
        const location = buildManualLocation(address);

        if (!location) {
            setError('Ingresá una dirección.');
            return;
        }

        onSubmit(location);
    };

    return (
        <View style={styles.container}>
            <FormInput
                label="Dirección del lugar"
                value={address}
                onChangeText={text => {
                    setAddress(text);
                    setError('');
                }}
                placeholder="Ej: Av. Mitre 123, Avellaneda"
            />

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <View style={styles.row}>
                <View style={styles.flex}>
                    <AppButton title="Guardar dirección" onPress={handleSubmit} />
                </View>
                <View style={styles.flex}>
                    <AppButton title="Cancelar" variant="outline" onPress={onCancel} />
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { gap: 8 },
    row: { flexDirection: 'row', gap: 8 },
    flex: { flex: 1 },
    error: { color: colors.error },
});
