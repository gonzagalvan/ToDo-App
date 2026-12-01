import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import AppButton from './AppButton';
import FormInput from './FormInput';
import { TaskContact } from '../types/task';
import { buildManualContact } from '../utils/manualEntry';
import { colors } from '../theme';

interface ManualContactFormProps {
    onSubmit: (contact: TaskContact) => void;
    onCancel: () => void;
}

/** Fallback de contactos denegados: cargar el responsable a mano. */
export default function ManualContactForm({ onSubmit, onCancel }: ManualContactFormProps) {
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = () => {
        const contact = buildManualContact(name, phone);

        if (!contact) {
            setError('Ingresá el nombre del responsable.');
            return;
        }

        onSubmit(contact);
    };

    return (
        <View style={styles.container}>
            <FormInput
                label="Nombre del responsable"
                value={name}
                onChangeText={text => {
                    setName(text);
                    setError('');
                }}
            />
            <FormInput
                label="Teléfono (opcional)"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
            />

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <View style={styles.row}>
                <View style={styles.flex}>
                    <AppButton title="Guardar contacto" onPress={handleSubmit} />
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
