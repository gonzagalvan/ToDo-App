import { useEffect, useState } from 'react';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Alert, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useAuthStore } from '../store/authStore';
import { useTaskStore } from '../store/taskStore';
import { mediaService } from '../services/mediaService';
import { locationService } from '../services/locationService';
import { contactService } from '../services/contactService';
import { calendarService } from '../services/calendarService';
import { TaskContact, TaskLocation } from '../types/task';
import { ResourceResult } from '../types/resource';
import { RootStackParamList } from '../types/navigation';
import { validateTaskTitle } from '../utils/validation';
import { formatCoordinates, formatLocation } from '../utils/location';
import { handleResourceResult, ResourceFallback } from '../utils/resourceFeedback';
import AppButton from '../components/AppButton';
import AttachmentField from '../components/AttachmentField';
import ManualContactForm from '../components/ManualContactForm';
import ManualLocationForm from '../components/ManualLocationForm';
import FormInput from '../components/FormInput';
import { colors } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'CreateTask'>;

type BusyAction = 'photo' | 'location' | 'contact' | 'calendar' | null;

export default function CreateTaskScreen({ navigation }: Props) {
    const [title, setTitle] = useState('');
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const [busy, setBusy] = useState<BusyAction>(null);
    const [dueDate, setDueDate] = useState<Date | null>(null);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showTimePicker, setShowTimePicker] = useState(false);
    const [photoUri, setPhotoUri] = useState<string | null>(null);
    const [location, setLocation] = useState<TaskLocation | null>(null);
    const [contact, setContact] = useState<TaskContact | null>(null);
    const [addToCalendar, setAddToCalendar] = useState(false);
    // Fallbacks: se activan cuando el usuario deniega el permiso correspondiente.
    const [manualLocation, setManualLocation] = useState(false);
    const [manualContact, setManualContact] = useState(false);

    const user = useAuthStore(state => state.user);
    const createTask = useTaskStore(state => state.createTask);

    useEffect(() => {
        setError('');
    }, [title]);

    /** Ejecuta una acción sobre un recurso del dispositivo mostrando el feedback correspondiente. */
    async function runResource<T>(
        action: Exclude<BusyAction, null>,
        resourceLabel: string,
        request: () => Promise<ResourceResult<T>>,
        onOk: (data: T) => void,
        fallback?: ResourceFallback,
    ) {
        setBusy(action);
        try {
            handleResourceResult(await request(), resourceLabel, onOk, fallback);
        } finally {
            setBusy(null);
        }
    }

    const handlePickFromGallery = () =>
        runResource('photo', 'la galería', mediaService.pickFromGallery, setPhotoUri);

    // Cámara denegada -> se ofrece elegir la foto desde la galería.
    const handleTakePhoto = () =>
        runResource('photo', 'la cámara', mediaService.takePhoto, setPhotoUri, {
            label: 'Elegir de la galería',
            onPress: handlePickFromGallery,
        });

    // Ubicación denegada -> se ofrece ingresar la dirección manualmente.
    const handleCurrentLocation = () =>
        runResource('location', 'la ubicación', locationService.getCurrentLocation, setLocation, {
            label: 'Ingresar dirección',
            onPress: () => setManualLocation(true),
        });

    // Contactos denegados -> se ofrece cargar el responsable manualmente.
    const handleChooseContact = () =>
        runResource('contact', 'los contactos', contactService.pickContact, setContact, {
            label: 'Cargar manualmente',
            onPress: () => setManualContact(true),
        });

    const handleToggleCalendar = async () => {
        if (addToCalendar) {
            setAddToCalendar(false);
            return;
        }

        // El permiso se pide al activar la opción, así el rechazo se informa en el momento.
        await runResource('calendar', 'el calendario', calendarService.requestAccess, () =>
            setAddToCalendar(true),
        );
    };

    const handleSave = async () => {
        const titleError = validateTaskTitle(title);

        if (titleError) {
            setError(titleError);
            return;
        }

        if (!user) {
            setError('Debés iniciar sesión para crear una tarea.');
            return;
        }

        try {
            setSaving(true);
            setError('');

            const task = await createTask({
                userId: user.id,
                title,
                dueDate,
                photoUri,
                location,
                contact,
                addToCalendar,
            });

            if (addToCalendar && !task.calendarEventId) {
                Alert.alert(
                    'Tarea guardada',
                    'No se pudo crear el evento en el calendario del dispositivo.',
                );
            }

            navigation.goBack();
        } catch (err) {
            console.error('Error al crear la tarea:', err);
            setError('No se pudo guardar la tarea. Intentá nuevamente.');
        } finally {
            setSaving(false);
        }
    };

    const isBusy = busy !== null || saving;

    return (
        <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.container}
            keyboardShouldPersistTaps="handled"
        >
            <Text style={styles.heading}>Nueva tarea</Text>

            <FormInput
                label="Título de la tarea"
                value={title}
                onChangeText={setTitle}
            />

            <AppButton
                title={
                    dueDate
                        ? `Fecha: ${dueDate.toLocaleDateString()}`
                        : 'Elegir fecha de vencimiento'
                }
                variant="outline"
                onPress={() => setShowDatePicker(true)}
            />

            <AppButton
                title={
                    dueDate
                        ? `Hora: ${dueDate.toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                          })}`
                        : 'Elegí primero la fecha'
                }
                variant="outline"
                onPress={() => setShowTimePicker(true)}
                disabled={!dueDate}
            />

            {showDatePicker && (
                <DateTimePicker
                    value={dueDate || new Date()}
                    mode="date"
                    minimumDate={new Date()}
                    onChange={(event, selectedDate) => {
                        setShowDatePicker(false);

                        if (selectedDate) {
                            const newDate = new Date(dueDate || new Date());

                            newDate.setFullYear(
                                selectedDate.getFullYear(),
                                selectedDate.getMonth(),
                                selectedDate.getDate(),
                            );

                            setDueDate(newDate);
                        }
                    }}
                />
            )}

            {showTimePicker && (
                <DateTimePicker
                    value={dueDate || new Date()}
                    mode="time"
                    onChange={(event, selectedTime) => {
                        setShowTimePicker(false);

                        if (selectedTime) {
                            const newDate = new Date(dueDate || new Date());

                            newDate.setHours(
                                selectedTime.getHours(),
                                selectedTime.getMinutes(),
                                0,
                                0,
                            );

                            setDueDate(newDate);
                        }
                    }}
                />
            )}

            <AttachmentField
                label="Foto"
                filled={
                    photoUri ? (
                        <Image
                            source={{ uri: photoUri }}
                            style={styles.preview}
                            accessibilityLabel="Vista previa de la foto"
                        />
                    ) : null
                }
                onClear={() => setPhotoUri(null)}
            >
                <View style={styles.row}>
                    <View style={styles.flex}>
                        <AppButton
                            title="Tomar foto"
                            variant="outline"
                            loading={busy === 'photo'}
                            disabled={isBusy}
                            onPress={handleTakePhoto}
                        />
                    </View>
                    <View style={styles.flex}>
                        <AppButton
                            title="Galería"
                            variant="outline"
                            disabled={isBusy}
                            onPress={handlePickFromGallery}
                        />
                    </View>
                </View>
            </AttachmentField>

            <AttachmentField
                label="Lugar de la tarea"
                filled={
                    location ? (
                        <>
                            <Text style={styles.value}>📍 {formatLocation(location)}</Text>
                            {location.address && formatCoordinates(location) ? (
                                <Text style={styles.hint}>{formatCoordinates(location)}</Text>
                            ) : null}
                        </>
                    ) : null
                }
                onClear={() => setLocation(null)}
            >
                {manualLocation ? (
                    <ManualLocationForm
                        onSubmit={manual => {
                            setLocation(manual);
                            setManualLocation(false);
                        }}
                        onCancel={() => setManualLocation(false)}
                    />
                ) : (
                    <AppButton
                        title="Usar mi ubicación actual"
                        variant="outline"
                        loading={busy === 'location'}
                        disabled={isBusy}
                        onPress={handleCurrentLocation}
                    />
                )}
            </AttachmentField>

            <AttachmentField
                label="Responsable"
                filled={
                    contact ? (
                        <Text style={styles.value}>
                            👤 {contact.name}
                            {contact.phone ? ` · ${contact.phone}` : ''}
                        </Text>
                    ) : null
                }
                onClear={() => setContact(null)}
            >
                {manualContact ? (
                    <ManualContactForm
                        onSubmit={manual => {
                            setContact(manual);
                            setManualContact(false);
                        }}
                        onCancel={() => setManualContact(false)}
                    />
                ) : (
                    <AppButton
                        title="Elegir contacto"
                        variant="outline"
                        loading={busy === 'contact'}
                        disabled={isBusy}
                        onPress={handleChooseContact}
                    />
                )}
            </AttachmentField>

            <AppButton
                title={
                    addToCalendar
                        ? '📅 Se agregará al calendario (tocar para quitar)'
                        : dueDate
                          ? 'Agregar al calendario del dispositivo'
                          : 'Agregar al calendario (elegí primero la fecha)'
                }
                variant="outline"
                loading={busy === 'calendar'}
                disabled={!dueDate || isBusy}
                onPress={handleToggleCalendar}
            />

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <AppButton
                title="Guardar tarea"
                onPress={handleSave}
                loading={saving}
                disabled={busy !== null}
            />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    scroll: {
        flex: 1,
        backgroundColor: colors.background,
    },
    container: {
        padding: 24,
        gap: 16,
    },
    heading: {
        fontSize: 24,
        fontWeight: '700',
        color: colors.text,
    },
    row: {
        flexDirection: 'row',
        gap: 8,
    },
    flex: {
        flex: 1,
    },
    preview: {
        width: '100%',
        height: 180,
        borderRadius: 8,
        backgroundColor: colors.border,
    },
    value: {
        fontSize: 16,
        color: colors.text,
    },
    hint: {
        fontSize: 12,
        color: colors.textMuted,
    },
    error: {
        color: colors.error,
    },
});
