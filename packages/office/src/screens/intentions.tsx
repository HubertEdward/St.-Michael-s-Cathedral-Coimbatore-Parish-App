import {
  addDays,
  formatDate,
  formatTime,
  parishClock,
  useIntentions,
  useServices,
  useSetIntentionStatus,
  type MassIntention,
  type RequestStatus,
  type Service,
} from '@parish/core';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Card, DataTable, SegmentedButtons, Text, useTheme } from 'react-native-paper';

import { Choice } from '../components/Choice';
import { PrintIntentions } from '../components/PrintIntentions';
import { Page } from '../components/Page';
import { StatusChip } from '../components/StatusChip';
import { intentionTypes } from '../printing/sheet';

type Filter = 'submitted' | 'approved' | 'all';

export default function Intentions() {
  const theme = useTheme();
  const intentions = useIntentions();
  const services = useServices();
  const setStatus = useSetIntentionStatus();
  const [filter, setFilter] = useState<Filter>('submitted');
  const serviceOf = (id: string) => services.data?.find((s) => s.id === id);
  const shown = (intentions.data ?? []).filter((i) => filter === 'all' || i.status === filter);

  return (
    <Page title="Mass intentions" description="Approve requests, then print the list the priest reads at each Mass.">
      <SegmentedButtons
        value={filter}
        onValueChange={(v) => setFilter(v as Filter)}
        buttons={[
          { value: 'submitted', label: 'New' },
          { value: 'approved', label: 'Approved' },
          { value: 'all', label: 'All' },
        ]}
      />
      <Card mode="outlined">
        <DataTable>
          <DataTable.Header>
            <DataTable.Title style={styles.mass}>Mass</DataTable.Title>
            <DataTable.Title style={styles.wide}>Intention</DataTable.Title>
            <DataTable.Title style={styles.wide}>Requested by</DataTable.Title>
            <DataTable.Title style={styles.status}>Status</DataTable.Title>
            <DataTable.Title style={styles.actions}>Actions</DataTable.Title>
          </DataTable.Header>
          {shown.length === 0 && (
            <View style={[styles.row, { borderColor: theme.colors.outlineVariant }]}>
              <Text variant="bodyMedium">No requests here.</Text>
            </View>
          )}
          {shown.map((i) => {
            const service = serviceOf(i.serviceId);
            return (
              <View key={i.id} style={[styles.row, { borderColor: theme.colors.outlineVariant }]}>
                <View style={[styles.cell, styles.mass]}>
                  <Text variant="bodyMedium">{formatDate(i.massDate, 'en')}</Text>
                  <Text variant="bodySmall">{service ? formatTime(service.time, 'en') : 'Mass removed'}</Text>
                </View>
                <View style={[styles.cell, styles.wide]}>
                  <Text variant="bodyMedium">{i.names}</Text>
                  <Text variant="bodySmall">{intentionTypes[i.type].en}{i.note ? ` · ${i.note}` : ''}</Text>
                </View>
                <View style={[styles.cell, styles.wide]}>
                  <Text variant="bodyMedium">{i.requesterName}</Text>
                  <Text variant="bodySmall">{i.phone}</Text>
                </View>
                <View style={[styles.cell, styles.status]}>
                  <StatusChip status={i.status} />
                </View>
                <View style={[styles.cell, styles.actions, styles.buttons]}>
                  {nextActions(i.status).map(([status, label]) => (
                    <Button key={status} compact mode={status === 'declined' ? 'text' : 'contained-tonal'} onPress={() => setStatus.mutate([i.id, status])}>
                      {label}
                    </Button>
                  ))}
                </View>
              </View>
            );
          })}
        </DataTable>
      </Card>

      <PriestList intentions={intentions.data ?? []} services={services.data ?? []} />
    </Page>
  );
}

function nextActions(status: RequestStatus): [RequestStatus, string][] {
  switch (status) {
    case 'submitted':
      return [
        ['approved', 'Approve'],
        ['declined', 'Decline'],
      ];
    case 'approved':
      return [['completed', 'Mark offered']];
    default:
      return [];
  }
}

/** The approved intentions for one day, grouped by Mass; printed, each Mass gets a page of its own. */
function PriestList({ intentions, services }: { intentions: MassIntention[]; services: Service[] }) {
  const today = parishClock(new Date()).date;
  const [date, setDate] = useState(today);
  const week = Array.from({ length: 8 }, (_, i) => addDays(today, i));
  const approved = intentions.filter((i) => i.massDate === date && i.status === 'approved');
  const masses = services
    .filter((s) => approved.some((i) => i.serviceId === s.id))
    .sort((a, b) => a.time.localeCompare(b.time));

  return (
    <Card mode="outlined">
      <Card.Title title="Priest’s list" subtitle="Approved intentions for one day" titleVariant="titleMedium" />
      <Card.Content style={{ gap: 12 }}>
        <Choice options={week.map((d) => ({ value: d, label: formatDate(d, 'en') }))} value={date} onChange={setDate} />
        {masses.length === 0 && <Text variant="bodyMedium">No approved intentions for this day.</Text>}
        {masses.map((s) => (
          <View key={s.id} style={{ gap: 4 }}>
            <Text variant="titleSmall">{formatTime(s.time, 'en')} Mass</Text>
            {approved
              .filter((i) => i.serviceId === s.id)
              .map((i) => (
                <Text key={i.id} variant="bodyMedium">
                  • {intentionTypes[i.type].en}: {i.names}
                </Text>
              ))}
          </View>
        ))}
      </Card.Content>
      {masses.length > 0 && (
        <Card.Actions>
          <PrintIntentions
            label={masses.length === 1 ? 'Print' : `Print ${masses.length} Masses`}
            masses={masses.map((service) => ({ date, service, intentions: approved.filter((i) => i.serviceId === service.id) }))}
          />
        </Card.Actions>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', paddingVertical: 10, paddingHorizontal: 16, borderTopWidth: StyleSheet.hairlineWidth },
  cell: { justifyContent: 'center', paddingRight: 12 },
  mass: { flex: 1.2 },
  wide: { flex: 2 },
  status: { flex: 1 },
  actions: { flex: 2 },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignItems: 'center', justifyContent: 'flex-start' },
});
