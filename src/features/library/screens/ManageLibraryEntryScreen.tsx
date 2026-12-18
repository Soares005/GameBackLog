import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { useEffect, useState } from 'react';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { useLibrary } from '../context/LibraryContext';
import type { LibraryStatus } from '../types';
import { LIBRARY_STATUSES } from '../types';
import type { NavigationProp, RootStackParamList } from '../../../navigation/types';
import { Colors } from '../../../theme/colors';
import { Layout, Radius, Spacing } from '../../../theme/spacing';
import { Typography } from '../../../theme/typography';
import { PrimaryButton } from '../../../components/PrimaryButton';
import { RawgAttribution } from '../../../components/RawgAttribution';
import { StatusBadge } from '../../../components/StatusBadge';
import { SectionHeader } from '../../../components/SectionHeader';

export default function ManageLibraryEntryScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProp<RootStackParamList, 'ManageLibraryEntry'>>();
  const { width } = useWindowDimensions();
  const isWide = width >= 720;
  const { game, entry } = route.params;
  const { addEntry, updateEntry, removeEntry } = useLibrary();
  const isEdit = !!entry;

  useEffect(() => {
    navigation.setOptions({ title: isEdit ? 'Editar entrada' : 'Adicionar à biblioteca' });
  }, [navigation, isEdit]);

  const [status, setStatus] = useState<LibraryStatus>(entry?.status ?? 'Quero jogar');
  const [platform, setPlatform] = useState(entry?.platform ?? '');
  const [rating, setRating] = useState(entry?.personalRating?.toString() ?? '');
  const [review, setReview] = useState(entry?.review ?? '');

  const [statusError, setStatusError] = useState(false);
  const [platformError, setPlatformError] = useState(false);
  const [ratingError, setRatingError] = useState(false);

  const validate = (): boolean => {
    let valid = true;

    if (!status) {
      setStatusError(true);
      valid = false;
    } else {
      setStatusError(false);
    }

    if (!platform.trim()) {
      setPlatformError(true);
      valid = false;
    } else {
      setPlatformError(false);
    }

    if (rating.trim() !== '') {
      const value = Number(rating);
      if (!Number.isFinite(value) || value < 0 || value > 10) {
        setRatingError(true);
        valid = false;
      } else {
        setRatingError(false);
      }
    } else {
      setRatingError(false);
    }

    return valid;
  };

  const onSave = () => {
    if (!validate()) return;

    const entryData = {
      gameId: game.id,
      game,
      status,
      platform: platform.trim(),
      personalRating: rating.trim() === '' ? null : Number(rating),
      review: review.trim(),
    };

    if (isEdit) {
      updateEntry(game.id, {
        status,
        platform: platform.trim(),
        personalRating: rating.trim() === '' ? null : Number(rating),
        review: review.trim(),
      });
    } else {
      addEntry(entryData);
    }

    navigation.goBack();
  };

  const onRemove = () => {
    if (!entry) return;
    Alert.alert(
      'Remover da biblioteca',
      `Tem a certeza que pretende remover "${game.name}" da sua biblioteca?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: () => {
            removeEntry(game.id);
            navigation.goBack();
          },
        },
      ],
    );
  };

  const maxReviewLength = 300;

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.content, isWide && styles.contentWide]}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.headerBlock}>
        <Text style={styles.title}>{game.name}</Text>
        <Text style={styles.gameName}>{isEdit ? 'Atualiza o teu registo pessoal' : 'O teu registo pessoal do jogo'}</Text>
      </View>

      <View style={styles.formSection}>
        <SectionHeader title="Estado do jogo" subtitle="Escolhe o ponto em que estás com este título" />
        <View style={styles.statusRow}>
          {LIBRARY_STATUSES.map((value) => {
            const isActive = status === value;
            return (
              <Pressable
                key={value}
                accessibilityRole="button"
                accessibilityState={{ selected: isActive }}
                style={({ pressed }) => [
                  styles.statusChip,
                  isActive && styles.statusChipActive,
                  pressed && styles.statusChipPressed,
                ]}
                onPress={() => setStatus(value)}
              >
                <StatusBadge status={value} compact />
              </Pressable>
            );
          })}
        </View>
        {statusError && <Text style={styles.errorText}>Selecione um estado para o jogo.</Text>}
      </View>

      <View style={styles.formSection}>
        <SectionHeader title="Plataforma" subtitle="Onde estás a jogar ou pretendes jogar" />
        <TextInput
          style={[styles.input, platformError && styles.inputError]}
          placeholder="Ex.: PlayStation 5, PC, Nintendo Switch"
          value={platform}
          onChangeText={setPlatform}
          placeholderTextColor={Colors.placeholderText}
          selectionColor={Colors.accent}
          accessibilityLabel="Plataforma do jogo"
        />
        {platformError && <Text style={styles.errorText}>A plataforma é obrigatória.</Text>}
      </View>

      <View style={styles.formSection}>
        <SectionHeader title="Classificação pessoal" subtitle="Uma nota tua, entre 0 e 10 (opcional)" />
        <TextInput
          style={[styles.input, ratingError && styles.inputError]}
          placeholder="—"
          value={rating}
          onChangeText={setRating}
          keyboardType="numeric"
          placeholderTextColor={Colors.placeholderText}
          selectionColor={Colors.accent}
          accessibilityLabel="Classificação pessoal entre zero e dez"
        />
        {ratingError && <Text style={styles.errorText}>A classificação deve ser um número entre 0 e 10.</Text>}
      </View>

      <View style={styles.formSection}>
        <SectionHeader title="Opinião pessoal" subtitle="Guarda uma nota para te lembrares do jogo" />
        <TextInput
          style={styles.reviewInput}
          placeholder="O que achaste deste jogo?"
          value={review}
          onChangeText={setReview}
          placeholderTextColor={Colors.placeholderText}
          selectionColor={Colors.accent}
          maxLength={maxReviewLength}
          multiline
          numberOfLines={4}
          accessibilityLabel="Opinião pessoal sobre o jogo"
        />
        <Text style={styles.counter}>{review.length}/{maxReviewLength}</Text>
      </View>

      <View style={[styles.actionsRow, isWide && styles.actionsRowWide]}>
        <View style={styles.actionItem}>
          <PrimaryButton
            title={isEdit ? 'Guardar alterações' : 'Adicionar à biblioteca'}
            onPress={onSave}
            fullWidth
          />
        </View>
        <View style={styles.actionItem}>
          <PrimaryButton title="Cancelar" onPress={() => navigation.goBack()} outline fullWidth />
        </View>
      </View>

      {isEdit && (
        <Pressable
          accessibilityRole="button"
          onPress={onRemove}
          style={({ pressed }) => [styles.removeButton, pressed && styles.removePressed]}
          hitSlop={8}
        >
          <Text style={styles.removeText}>Remover entrada</Text>
        </Pressable>
      )}

      <RawgAttribution />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    width: '100%',
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  contentWide: {
    maxWidth: Layout.formMaxWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.xxxl,
  },
  headerBlock: {
    marginBottom: Spacing.xxl,
  },
  title: {
    ...Typography.h2,
    color: Colors.text,
  },
  gameName: {
    ...Typography.body,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  formSection: {
    marginBottom: Spacing.xl,
  },
  statusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  statusChip: {
    minHeight: 48,
    justifyContent: 'center',
    padding: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    backgroundColor: Colors.surface,
  },
  statusChipActive: {
    borderColor: Colors.accent,
    backgroundColor: Colors.accentSoft,
  },
  statusChipPressed: {
    opacity: 0.78,
  },
  input: {
    minHeight: 54,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    backgroundColor: Colors.inputBackground,
    color: Colors.text,
    fontSize: 16,
  },
  inputError: {
    borderColor: Colors.error,
  },
  reviewInput: {
    minHeight: 144,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    backgroundColor: Colors.inputBackground,
    color: Colors.text,
    fontSize: 16,
    textAlignVertical: 'top',
  },
  counter: {
    ...Typography.caption,
    color: Colors.textMuted,
    alignSelf: 'flex-end',
    marginTop: Spacing.sm,
  },
  errorText: {
    ...Typography.bodySmall,
    color: Colors.error,
    marginTop: Spacing.sm,
  },
  actionsRow: {
    gap: Spacing.md,
    marginTop: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  actionsRowWide: {
    flexDirection: 'row',
  },
  actionItem: {
    flex: 1,
  },
  removeButton: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  removePressed: {
    opacity: 0.72,
  },
  removeText: {
    ...Typography.bodySmall,
    color: Colors.error,
    fontWeight: '600',
  },
});
