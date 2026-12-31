import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ArrowLeft, Pencil, Phone, UserPlus } from 'lucide-react-native';
import { COLORS } from '../constants/healthCenter';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import { useLanguage } from '../i18n/LanguageContext';
import type { ManageFilter, StaffMember } from '../types';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { ResponsiveGrid } from '../components/ResponsiveGrid';
import { AddStaffModal } from '../components/modals/AddStaffModal';
import { DeleteConfirmModal } from '../components/modals/DeleteConfirmModal';
import { EditStaffModal } from '../components/modals/EditStaffModal';
import { InfoPasswordModal } from '../components/modals/InfoPasswordModal';

interface ManageStaffViewProps {
  onBackToOverview: () => void;
}

export const ManageStaffView: React.FC<ManageStaffViewProps> = ({ onBackToOverview }) => {
  const { state, restoreStaff, permanentlyDeleteOrRemoveStaff } = useApp();
  const { isMobile, isTablet } = useResponsive();
  const { t, tr } = useLanguage();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<ManageFilter>('all');

  const [addOpen, setAddOpen] = useState(false);
  const [infoStaff, setInfoStaff] = useState<StaffMember | null>(null);
  const [editStaff, setEditStaff] = useState<StaffMember | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<StaffMember | null>(null);

  const activeCount = useMemo(() => state.staff.filter((p) => !p.removed).length, [state.staff]);
  const removedCount = useMemo(() => state.staff.filter((p) => p.removed).length, [state.staff]);

  const filteredStaff = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.staff.filter((p) => {
      if (filter === 'all' && p.removed) return false;
      if (filter === 'removed' && !p.removed) return false;
      if (!q) return true;
      return `${p.name} ${p.id} ${p.designation} ${p.area} ${p.shiftTiming}`
        .toLowerCase()
        .includes(q);
    });
  }, [filter, search, state.staff]);

  return (
    <View className="gap-5 pb-10">
      <View className="gap-2">
        <Pressable onPress={onBackToOverview} className="flex-row items-center gap-1.5 self-start py-1">
          <ArrowLeft size={16} color={COLORS.brand} />
          <Text className="text-sm font-bold text-brand">{t.backToOverview}</Text>
        </Pressable>
        <Text className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
          {t.manageStaff}
        </Text>
        <Text className="text-sm text-muted">{t.manageStaffSubtitle}</Text>
      </View>

      <View
        className={
          isMobile
            ? 'gap-3 min-w-0'
            : 'flex-row items-center justify-between gap-3 flex-wrap min-w-0'
        }
      >
        <View className={isMobile ? 'gap-2.5 w-full' : 'flex-row items-center gap-3 flex-1 min-w-[260px] flex-wrap'}>
          <View className={isMobile ? 'w-full' : 'flex-1 min-w-[210px]'}>
            <Input
              isSearch
              rounded="full"
              value={search}
              onChangeText={setSearch}
              placeholder={t.searchPlaceholder}
            />
          </View>

          <View className="flex-row items-center bg-[#f1f5f9] p-1 rounded-full border border-brand-border">
            <Pressable
              onPress={() => setFilter('all')}
              className={`px-3.5 py-2 rounded-full ${filter === 'all' ? 'bg-brand' : ''}`}
            >
              <Text className={`text-xs sm:text-sm font-bold ${filter === 'all' ? 'text-white' : 'text-muted'}`}>
                {t.allLabel} ({activeCount})
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setFilter('removed')}
              className={`px-3.5 py-2 rounded-full ${filter === 'removed' ? 'bg-brand' : ''}`}
            >
              <Text className={`text-xs sm:text-sm font-bold ${filter === 'removed' ? 'text-white' : 'text-muted'}`}>
                {t.removedLabel} ({removedCount})
              </Text>
            </Pressable>
          </View>
        </View>

        <Button
          variant="brand"
          rounded="full"
          size="md"
          leftIcon={<UserPlus size={16} color="#FFFFFF" />}
          onPress={() => setAddOpen(true)}
        >
          {t.addStaff}
        </Button>
      </View>

      <Card className="w-full overflow-hidden">
        <View className="p-4 sm:p-5">
          {filteredStaff.length === 0 ? (
            <Text className="text-sm text-muted text-center py-8">{t.noMatchingTitle}</Text>
          ) : (
            <ResponsiveGrid
              items={filteredStaff}
              columns={isTablet ? 2 : 1}
              keyExtractor={(s) => s.id}
              renderItem={(s) => (
                <View
                  className={`flex-1 h-full rounded-2xl border border-brand-border p-4 gap-3 justify-between ${
                    s.removed ? 'bg-rose-50/40' : 'bg-white'
                  }`}
                >
                  <View className="gap-2.5">
                    <View className="flex-row items-center justify-between gap-2">
                      <View className="flex-row items-center gap-3 flex-1 min-w-0">
                        <Avatar initials={s.initials} bg={s.avatarBg} color={s.avatarColor} size="md" />
                        <View className="flex-1 min-w-0">
                          <Text className="font-bold text-base text-ink" numberOfLines={1}>
                            {s.name}
                          </Text>
                          <Text className="text-xs sm:text-sm text-muted mt-0.5" numberOfLines={1}>
                            {s.id} · {tr(s.designation)}
                          </Text>
                        </View>
                      </View>
                      <View className="px-2.5 py-0.5 rounded-full bg-brand-soft border border-brand-roseborder shrink-0">
                        <Text className="text-xs font-bold text-brand">{s.roleGroup}</Text>
                      </View>
                    </View>

                    <Text className="text-sm text-muted">{tr(s.area)} · {s.shiftTiming}</Text>
                    <View className="flex-row items-center gap-1.5">
                      <Phone size={13} color={COLORS.muted} />
                      <Text className="text-xs font-semibold text-ink">{s.mobile}</Text>
                    </View>
                  </View>

                  <View className="flex-row flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                    <Pressable onPress={() => setInfoStaff(s)} className="px-3.5 py-2 rounded-full bg-indigo-50">
                      <Text className="text-xs sm:text-sm font-bold text-indigo-700">{t.info}</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => setEditStaff(s)}
                      className="flex-row items-center gap-1 px-3.5 py-2 rounded-full bg-amber-50"
                    >
                      <Pencil size={13} color={COLORS.amber800} />
                      <Text className="text-xs sm:text-sm font-bold text-amber-800">{t.edit}</Text>
                    </Pressable>
                    {s.removed ? (
                      <Pressable onPress={() => restoreStaff(s.id)} className="px-3.5 py-2 rounded-full bg-emerald-50">
                        <Text className="text-xs sm:text-sm font-bold text-emerald-700">{t.restore}</Text>
                      </Pressable>
                    ) : null}
                    <Pressable onPress={() => setDeleteTarget(s)} className="px-3.5 py-2 rounded-full bg-rose-50">
                      <Text className="text-xs sm:text-sm font-bold text-rose-700">
                        {s.removed ? t.deleteBtn : t.remove}
                      </Text>
                    </Pressable>
                  </View>
                </View>
              )}
            />
          )}
        </View>
      </Card>

      <AddStaffModal visible={addOpen} onClose={() => setAddOpen(false)} />
      <InfoPasswordModal staff={infoStaff} onClose={() => setInfoStaff(null)} />
      <EditStaffModal staff={editStaff} onClose={() => setEditStaff(null)} />
      <DeleteConfirmModal
        staff={deleteTarget}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            permanentlyDeleteOrRemoveStaff(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
      />
    </View>
  );
};
