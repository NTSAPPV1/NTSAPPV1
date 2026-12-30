import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Info, Pencil, Phone, Plus, RotateCcw, Trash2 } from 'lucide-react-native';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import { useLanguage } from '../i18n/LanguageContext';
import type { RootScreenName, WardenMember } from '../types';
import { AppShell } from '../components/AppShell';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { ResponsiveGrid } from '../components/ResponsiveGrid';
import { StaffFormModal } from '../components/modals/StaffFormModal';
import { StaffInfoModal } from '../components/modals/StaffInfoModal';

interface ManageStaffScreenProps {
  onNavigate: (
    route: RootScreenName,
    params?: { tab?: 'inbox' | 'tickets' | 'rules' }
  ) => void;
}

export const ManageStaffScreen: React.FC<ManageStaffScreenProps> = ({ onNavigate }) => {
  const { state, toggleRemoveWarden } = useApp();
  const { isDesktop, isTablet } = useResponsive();
  const { t } = useLanguage();

  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState<'All' | 'Removed'>('All');
  const [formOpen, setFormOpen] = useState(false);
  const [editingWarden, setEditingWarden] = useState<WardenMember | null>(null);
  const [infoWarden, setInfoWarden] = useState<WardenMember | null>(null);

  const counts = useMemo(() => {
    const total = state.wardens.length;
    const removed = state.wardens.filter((w) => w.removed).length;
    return { total, active: total - removed, removed };
  }, [state.wardens]);

  const list = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.wardens.filter((w) => {
      if (filterMode === 'Removed' && !w.removed) return false;
      if (!q) return true;
      return (
        w.name.toLowerCase().includes(q) ||
        (w.staffId || '').toLowerCase().includes(q) ||
        (w.mobile || '').toLowerCase().includes(q) ||
        (w.possible || '').toLowerCase().includes(q) ||
        w.year.toLowerCase().includes(q) ||
        w.hostel.toLowerCase().includes(q)
      );
    });
  }, [filterMode, search, state.wardens]);

  const cols = isDesktop || isTablet ? 2 : 1;

  return (
    <AppShell
      activeRoute="ManageStaff"
      pageSubtitle={t.manageStaffTitle}
      onNavigate={onNavigate}
      showBackToOverview
      enableProfilePopover
    >
      <ScrollView className="flex-1 bg-canvas" contentContainerClassName="pb-12">
        <View className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 gap-5">
          <Text className="text-[22px] sm:text-2xl font-bold text-slate-900">
            {t.manageStaffTitle}
          </Text>

          {/* Toolbar */}
          <Card className="p-4 sm:p-5 gap-4">
            <View className="flex-row flex-wrap items-center justify-between gap-3">
              <View className="flex-row flex-wrap items-center gap-2.5">
                <Button
                  size="sm"
                  variant="brand"
                  leftIcon={<Plus size={14} color="#FFFFFF" />}
                  onPress={() => {
                    setEditingWarden(null);
                    setFormOpen(true);
                  }}
                >
                  {t.addStaff}
                </Button>

                <View className="px-3 py-1 rounded-full bg-slate-100">
                  <Text className="text-xs font-bold text-slate-700">
                    {t.total}: {counts.total}
                  </Text>
                </View>
                <View className="px-3 py-1 rounded-full bg-verified-soft border border-verified-border">
                  <Text className="text-xs font-bold text-verified">
                    {t.onRoster}: {counts.active}
                  </Text>
                </View>
                <View className="px-3 py-1 rounded-full bg-rose-50 border border-rose-200">
                  <Text className="text-xs font-bold text-rose-700">
                    {t.removed}: {counts.removed}
                  </Text>
                </View>
              </View>

              <View className="flex-row flex-wrap items-center gap-2.5 w-full lg:w-auto">
                <View className="flex-1 sm:w-64">
                  <Input
                    value={search}
                    onChangeText={setSearch}
                    placeholder="Search by name, ID, mobile..."
                  />
                </View>
                <View className="flex-row bg-slate-100 p-1 rounded-xl border border-slate-200">
                  {(['All', 'Removed'] as const).map((mode) => {
                    const active = filterMode === mode;
                    return (
                      <Pressable
                        key={mode}
                        onPress={() => setFilterMode(mode)}
                        className={`px-3.5 py-1.5 rounded-lg ${active ? 'bg-white shadow-sm' : ''}`}
                      >
                        <Text
                          className={`text-xs font-bold ${
                            active ? 'text-slate-900' : 'text-slate-600'
                          }`}
                        >
                          {mode === 'All' ? t.all : t.removed}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </View>
          </Card>

          {/* Warden Cards */}
          {list.length === 0 ? (
            <Card className="p-8 items-center">
              <Text className="text-sm text-slate-500">No staff members found.</Text>
            </Card>
          ) : (
            <ResponsiveGrid
              items={list}
              columns={cols}
              keyExtractor={(w) => String(w.id)}
              gapClassName="gap-3.5"
              renderItem={(w) => (
                <Card
                  className={`p-4 gap-3 ${w.removed ? 'opacity-65 bg-rose-50/30' : ''}`}
                >
                  <View className="flex-row items-start justify-between gap-3">
                    <View className="flex-row items-center gap-3 flex-1 min-w-0">
                      <Avatar initials={w.initials} bg={w.bg} color={w.fg} size="md" />
                      <View className="flex-1 min-w-0">
                        <View className="flex-row items-center gap-2">
                          <Text className="text-sm font-bold text-slate-900" numberOfLines={1}>
                            {w.name}
                          </Text>
                          <Pressable
                            onPress={() => setInfoWarden(w)}
                            className="w-5 h-5 rounded-full bg-maroon-soft border border-maroon-border items-center justify-center shrink-0"
                            accessibilityLabel={`Inspect ${w.name}`}
                          >
                            <Info size={11} color="#7b0323" />
                          </Pressable>
                        </View>
                        <Text className="text-xs text-slate-500 mt-0.5">
                          ID {w.staffId || 'TBC'} · {w.hostel} Hostel · {w.year}
                        </Text>
                      </View>
                    </View>
                  </View>

                  <View className="flex-row flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    <View className="flex-row items-center gap-2">
                      <View className="w-7 h-7 rounded-full bg-verified-soft items-center justify-center">
                        <Phone size={12} color="#0a8754" />
                      </View>
                      <Text className="text-xs font-semibold text-slate-700">
                        {w.mobile || 'TBC'}
                      </Text>
                    </View>

                    <View className="flex-row items-center gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        leftIcon={<Pencil size={12} color="#475569" />}
                        onPress={() => {
                          setEditingWarden(w);
                          setFormOpen(true);
                        }}
                      >
                        {t.edit}
                      </Button>

                      {w.removed ? (
                        <Button
                          size="sm"
                          variant="emerald"
                          leftIcon={<RotateCcw size={12} color="#0a8754" />}
                          onPress={() => toggleRemoveWarden(w.id)}
                        >
                          {t.restore}
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="danger"
                          leftIcon={<Trash2 size={12} color="#dc2626" />}
                          onPress={() => toggleRemoveWarden(w.id)}
                        >
                          {t.remove}
                        </Button>
                      )}
                    </View>
                  </View>
                </Card>
              )}
            />
          )}
        </View>
      </ScrollView>

      <StaffFormModal
        visible={formOpen}
        editingWarden={editingWarden}
        onClose={() => setFormOpen(false)}
      />
      <StaffInfoModal warden={infoWarden} onClose={() => setInfoWarden(null)} />
    </AppShell>
  );
};
