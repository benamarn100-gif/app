import { Linking, View } from 'react-native';

import { Avatar, Button, Card, FreshnessLabel, Text } from '@/components';
import {
  Accessibility,
  Check,
  ExternalLink,
  Languages,
  Mail,
  ShieldCheck,
  Star,
} from '@/components/icons';
import { makeStyles, useTheme } from '@/design/theme';
import { specialtyById } from '@/domain/seed/catalog';
import { ACCESSIBILITY_FEATURES, WEEKDAYS, type Doctor, type Practice } from '@/domain/types';
import { useT } from '@/i18n/useT';

export function OpeningHours({ practice }: { practice: Practice }) {
  const styles = useStyles();
  const { t } = useT();
  // Ohne Angaben nicht sieben Mal „geschlossen“ anzeigen
  if (!WEEKDAYS.some((day) => practice.openingHours[day]?.length)) {
    return (
      <Text variant="body" color="textSecondary">
        {t('practice.openingHoursNone')}
      </Text>
    );
  }
  return (
    <View style={styles.table}>
      {WEEKDAYS.map((day) => {
        const periods = practice.openingHours[day] ?? [];
        return (
          <View
            key={day}
            style={styles.tableRow}
            accessible
            accessibilityLabel={`${t(`weekday.${day}`)}: ${periods.length ? periods.map((p) => `${p.open}–${p.close}`).join(', ') : t('practice.closed')}`}
          >
            <Text variant="small" style={styles.dayCol}>
              {t(`weekday.${day}`)}
            </Text>
            <Text
              variant="small"
              color={periods.length ? 'textPrimary' : 'textSecondary'}
              style={styles.flex}
            >
              {periods.length
                ? periods.map((p) => `${p.open}–${p.close}`).join(' · ')
                : t('practice.closed')}
            </Text>
          </View>
        );
      })}
      {practice.source === 'osm' ? (
        <Text variant="caption" color="textSecondary" style={styles.top}>
          {t('practice.openingHoursOsm')}
        </Text>
      ) : null}
    </View>
  );
}

export function ServicesList({ practice }: { practice: Practice }) {
  const theme = useTheme();
  const styles = useStyles();
  const { t } = useT();
  return (
    <View style={styles.list}>
      {practice.services.map((key) => (
        <View key={key} style={styles.item}>
          <Check size={16} color={theme.colors.primary} strokeWidth={2.5} />
          <Text variant="body" style={styles.flex}>
            {t(`service.${key}` as 'service.checkup')}
          </Text>
        </View>
      ))}
    </View>
  );
}

export function AccessibilityInfo({ practice }: { practice: Practice }) {
  const theme = useTheme();
  const styles = useStyles();
  const { t } = useT();
  const features = ACCESSIBILITY_FEATURES.filter((f) => practice.accessibility[f]);
  if (!features.length) {
    return (
      <Text variant="body" color="textSecondary">
        {practice.source === 'osm' && practice.accessibility.wheelchair === false
          ? t('practice.accessibilityNotWheelchair')
          : t('practice.accessibilityNone')}
      </Text>
    );
  }
  return (
    <View style={styles.list}>
      {features.map((f) => (
        <View key={f} style={styles.item}>
          <Accessibility size={16} color={theme.colors.primary} strokeWidth={2.25} />
          <Text variant="body" style={styles.flex}>
            {t(`a11yFeature.${f}`)}
          </Text>
        </View>
      ))}
    </View>
  );
}

export function LanguagesAndInsurance({ practice }: { practice: Practice }) {
  const theme = useTheme();
  const styles = useStyles();
  const { t } = useT();
  return (
    <View style={styles.list}>
      <View style={styles.item}>
        <Languages size={16} color={theme.colors.primary} strokeWidth={2.25} />
        <Text variant="body" style={styles.flex}>
          {practice.languages.map((l) => t(`languageName.${l}` as 'languageName.de')).join(', ')}
        </Text>
      </View>
      <View style={styles.item}>
        <ShieldCheck size={16} color={theme.colors.primary} strokeWidth={2.25} />
        <Text variant="body" style={styles.flex}>
          {!practice.acceptsPublic
            ? t('practice.privateOnly')
            : practice.source === 'osm'
              ? // Verzeichnis: keine geprüfte Angabe zur Kassenzulassung
                t('practice.insuranceUnknown')
              : [
                  practice.acceptsPublic && t('practice.acceptsPublic'),
                  practice.acceptsPrivate && t('practice.acceptsPrivate'),
                ]
                  .filter(Boolean)
                  .join(' · ')}
        </Text>
      </View>
    </View>
  );
}

/** Bewertungen: zunächst nur Anzeigestruktur (Durchschnitt + Anzahl), keine Einzeltexte. */
export function Reviews({ practice }: { practice: Practice }) {
  const theme = useTheme();
  const styles = useStyles();
  const { t, locale } = useT();
  return (
    <Card tone="muted">
      {practice.rating ? (
        <View
          style={styles.item}
          accessible
          accessibilityLabel={t('card.ratingA11y', {
            value: practice.rating.average,
            count: practice.rating.count,
          })}
        >
          <Star
            size={18}
            color={theme.colors.statusFew}
            fill={theme.colors.statusFew}
            strokeWidth={2}
          />
          <Text variant="bodyStrong">
            {t('practice.reviewsSummary', {
              value: new Intl.NumberFormat(locale, { minimumFractionDigits: 1 }).format(
                practice.rating.average,
              ),
              count: practice.rating.count,
            })}
          </Text>
        </View>
      ) : (
        <Text variant="body" color="textSecondary">
          {t('practice.reviewsNone')}
        </Text>
      )}
      <Text variant="small" color="textSecondary" style={styles.top}>
        {t('practice.reviewsComingSoon')}
      </Text>
    </Card>
  );
}

export function DoctorsList({ doctors }: { doctors: Doctor[] }) {
  const styles = useStyles();
  const { t } = useT();
  return (
    <View style={styles.list}>
      {doctors.map((d) => {
        const specialty = specialtyById(d.specialtyIds[0] ?? 1);
        return (
          <View key={d.id} style={styles.doctor}>
            <Avatar name={d.name} size={40} photoUrl={d.photoUrl} />
            <View style={styles.flex}>
              <Text variant="bodyStrong">{d.name}</Text>
              <Text variant="small" color="textSecondary">
                {specialty ? t(`specialty.${specialty.slug}`) : ''}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

export function SourceInfo({
  practice,
  lastSyncedAt,
}: {
  practice: Practice;
  lastSyncedAt: string | null;
}) {
  const styles = useStyles();
  const { t } = useT();
  const label =
    practice.source === 'seed'
      ? t('practice.sourceSeed')
      : practice.source === 'osm'
        ? t('practice.sourceOsm')
        : t('practice.sourceDashboard');
  return (
    <View style={styles.list}>
      <Text variant="body">{label}</Text>
      <Text variant="small" color="textSecondary">
        {practice.sourceLicense}
      </Text>
      {practice.source === 'osm' ? (
        <Text variant="small" color="textSecondary">
          {t('practice.directoryNote')}
        </Text>
      ) : (
        <FreshnessLabel lastSyncedAt={lastSyncedAt} />
      )}
      {practice.sourceUrl ? (
        <Button
          variant="text"
          label={t('practice.correctOsm')}
          icon={ExternalLink}
          accessibilityHint={t('practice.correctOsmHint')}
          onPress={() => void Linking.openURL(practice.sourceUrl!)}
          style={styles.alignStart}
        />
      ) : null}
    </View>
  );
}

/** Mail an den Betreiber mit allem, was zur Zuordnung nötig ist (Name, Adresse, OSM-Verweis). */
export function ownerMailto(
  practice: Practice,
  kind: 'join' | 'remove',
  supportEmail: string,
): string {
  const ref = practice.sourceUrl?.replace('https://www.openstreetmap.org/', '') ?? practice.id;
  const where = `${practice.address.street}, ${practice.address.postalCode} ${practice.address.city}`;
  const subject =
    kind === 'join'
      ? `Pilotpraxis: ${practice.name}`
      : `Eintrag entfernen: ${practice.name} (${ref})`;
  const body =
    kind === 'join'
      ? `Guten Tag,\n\nwir möchten freie Termine über Terminlücke anbieten.\n\nPraxis: ${practice.name}\nAdresse: ${where}\nVerzeichnis: ${ref}\n\nAnsprechperson und Telefon für einen Rückruf:\n\n`
      : `Guten Tag,\n\nbitte entfernen Sie unseren Eintrag aus Terminlücke.\n\nPraxis: ${practice.name}\nAdresse: ${where}\nVerzeichnis: ${ref}\n\n`;
  return `mailto:${supportEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/**
 * Für Verzeichnis-Praxen: Weg für das Praxisteam, Online-Termine anzubieten oder den Eintrag
 * entfernen zu lassen (Widerspruch, Datenschutzerklärung Abschnitt 7). Immer „Sie“ – richtet sich
 * an die Praxis, nicht an Patientinnen und Patienten.
 */
export function PracticeOwnerHint({
  practice,
  supportEmail,
}: {
  practice: Practice;
  supportEmail: string;
}) {
  const styles = useStyles();
  const { t } = useT();
  return (
    <Card tone="muted" testID="practice-owner-hint">
      <View style={styles.list}>
        <Text variant="bodyStrong">{t('practice.ownerTitle')}</Text>
        <Text variant="small" color="textSecondary">
          {t('practice.ownerBody')}
        </Text>
        <View style={styles.ownerActions}>
          <Button
            variant="secondary"
            label={t('practice.ownerJoin')}
            icon={Mail}
            onPress={() => void Linking.openURL(ownerMailto(practice, 'join', supportEmail))}
          />
          <Button
            variant="text"
            label={t('practice.ownerRemove')}
            onPress={() => void Linking.openURL(ownerMailto(practice, 'remove', supportEmail))}
          />
        </View>
      </View>
    </Card>
  );
}

const useStyles = makeStyles((t) => ({
  table: { gap: t.space.xxs },
  tableRow: { flexDirection: 'row', gap: t.space.sm, paddingVertical: 2 },
  dayCol: { width: 110 },
  flex: { flex: 1 },
  list: { gap: t.space.xs },
  item: { flexDirection: 'row', alignItems: 'center', gap: t.space.xs },
  doctor: { flexDirection: 'row', alignItems: 'center', gap: t.space.sm },
  top: { marginTop: t.space.xs },
  alignStart: { alignSelf: 'flex-start' },
  ownerActions: { flexDirection: 'row', flexWrap: 'wrap', gap: t.space.xs, marginTop: t.space.xs },
}));
