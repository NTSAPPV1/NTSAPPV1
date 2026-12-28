import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ArrowLeft, Pencil, Phone, UserPlus } from 'lucide-react-native';
import { COLORS } from '../constants/campus';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import type { ManageFilter, StaffMember } from '../types';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { AddStaffModal } from '../components/modals/AddStaffModal';
import { DeleteConfirmModal } from '../components/modals/DeleteConfirmModal';
import { EditStaffModal } from '../components/modals/EditStaffModal';
import { InfoPasswordModal } from '../components/modals/InfoPasswordModal';

interface ManageStaffViewProps {
  onBackToOverview: () => void;
}

export const ManageStaffView: React.FC<ManageStaffViewProps> = ({ onBackToOverview }) => {
  const { state, restoreStaff, permanentlyDeleteOrRemoveStaff } = useApp();
  const { isMobile } = useResponsive();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<ManageFilter>('all');

  const [addOpen, setAddOpen] = useState(false);
  const [infoStaff, setInfoStaff] = useState<StaffMember | null>(null);
  const [editStaff, setEditStaff] = useState<StaffMember | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<StaffMember | null>(null);

  const activeCount = useMemo(
    () => state.staff.filter((s) => !s.removed).length,
    [state.staff]
  );
  const removedCount = useMemo(
    () => state.staff.filter((s) => s.removed).length,
    [state.staff]
  );

  const filteredStaff = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.staff.filter((s) => {
      if (filter === 'all' && s.removed) return false;
      if (filter === 'removed' && !s.removed) return false;
      if (q) {
        const hay = `${s.name} ${s.id} ${s.mobile || ''} ${s.area}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [filter, search, state.staff]);

  const renderMobileBadge = (s: StaffMember) => {
    if (s.removed) {
      return (
        <View className="flex-row items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 shrink-0">
          <View className="w-1.5 h-1.5 rounded-full bg-rose-600" />
          <Text className="text-xs font-semibold text-rose-700">Removed</Text>
        </View>
      );
    }
    return (
      <View className="flex-row items-center gap-2 shrink-0">
        <View className="w-7 h-7 rounded-full bg-emerald-50 items-center justify-center shrink-0">
          <Phone size={13} color={COLORS.emerald600} />
        </View>
        <Text
          className={`text-xs sm:text-sm font-medium ${
            s.mobile ? 'text-slate-600' : 'text-slate-400 italic'
          }`}
        >
          {s.mobile ? `+91 ${s.mobile}` : 'Not set'}
        </Text>
      </View>
    );
  };

  return (
    <View className="gap-6">
      {/* Header */}
      <View className="gap-2">
        <Pressable
          onPress={onBackToOverview}
          className="flex-row items-center gap-1.5 self-start"
        >
          <ArrowLeft size={16} color={COLORS.brand} />
          <Text className="text-sm font-semibold text-brand">Back to Overview</Text>
        </Pressable>
        <View>
          <Text className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
            Manage Staff
          </Text>
          <Text className="text-xs sm:text-sm text-muted mt-1">
            Add new staff members, inspect credentials, edit details, and control daily roster
            membership.
          </Text>
        </View>
      </View>

      {/* Toolbar */}
      <Card className="p-4 gap-4">
        <View
          className={
            isMobile ? 'gap-3' : 'flex-row items-center justify-between flex-wrap gap-4'
          }
        >
          <View className="flex-row flex-wrap items-center gap-3">
            <Button
              variant="brand"
              size="lg"
              rounded="full"
              leftIcon={<UserPlus size={16} color="#FFFFFF" />}
              onPress={() => setAddOpen(true)}
            >
              Add Staff
            </Button>

            {!isMobile ? (
              <View className="flex-row items-center gap-2 pl-3 border-l border-slate-200">
                <View className="px-3 py-1 rounded-full bg-slate-100">
                  <Text className="text-xs font-semibold text-slate-700">
                    Total: {state.staff.length}
                  </Text>
                </View>
                <View className="px-3 py-1 rounded-full bg-emerald-50">
                  <Text className="text-xs font-semibold text-emerald-700">
                    On Roster: {activeCount}
                  </Text>
                </View>
                <View className="px-3 py-1 rounded-full bg-rose-50">
                  <Text className="text-xs font-semibold text-rose-700">
                    Removed: {removedCount}
                  </Text>
                </View>
              </View>
            ) : null}
          </View>

          <View
            className={
              isMobile ? 'gap-3' : 'flex-row items-center gap-3'
            }
          >
            <Input
              isSearch
              rounded="full"
              value={search}
              onChangeText={setSearch}
              placeholder="Search by name, ID, mobile..."
              containerClassName={isMobile ? 'w-full' : 'w-64'}
            />

            <View className="flex-row items-center bg-[#F4EFF1] p-1 rounded-full border border-brand-border self-start">
              <Pressable
                onPress={() => setFilter('all')}
                className={`px-3 py-1 rounded-full ${filter === 'all' ? 'bg-white' : ''}`}
              >
                <Text
                  className={`text-xs ${
                    filter === 'all' ? 'font-bold text-brand' : 'font-medium text-muted'
                  }`}
                >
                  All
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setFilter('removed')}
                className={`px-3 py-1 rounded-full ${filter === 'removed' ? 'bg-white' : ''}`}
              >
                <Text
                  className={`text-xs ${
                    filter === 'removed' ? 'font-bold text-brand' : 'font-medium text-muted'
                  }`}
                >
                  Removed
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Card>

      {/* Staff List Card */}
      <Card className="overflow-hidden">
        {filteredStaff.length === 0 ? (
          <View className="py-12 px-6 items-center">
            <Text className="text-sm text-muted font-medium">
              No staff members found matching your search.
            </Text>
          </View>
        ) : !isMobile ? (
          /* Desktop/Tablet Table */
          <View>
            <View className="flex-row items-center border-b border-slate-100 bg-[#FAF7F8] py-3.5 px-5">
              <Text className="flex-[2] text-[11px] font-bold uppercase tracking-wider text-muted">
                Name
              </Text>
              <Text className="flex-1 text-[11px] font-bold uppercase tracking-wider text-muted">
                Mobile
              </Text>
              <Text className="flex-1 text-[11px] font-bold uppercase tracking-wider text-muted text-right">
                Actions
              </Text>
            </View>

            {filteredStaff.map((s, idx) => (
              <View
                key={s.id}
                className={`flex-row items-center py-3.5 px-5 ${
                  idx < filteredStaff.length - 1 ? 'border-b border-slate-100' : ''
                }`}
              >
                <View className="flex-[2] flex-row items-center gap-3 pr-3 min-w-0">
                  <Avatar
                    initials={s.initials}
                    bg={s.avatarBg}
                    color={s.avatarColor}
                    size="md"
                  />
                  <View className="flex-1 min-w-0">
                    <View className="flex-row items-center gap-1.5">
                      <Text className="text-sm font-bold text-ink" numberOfLines={1}>
                        {s.name}
                      </Text>
                      <Pressable
                        onPress={() => setInfoStaff(s)}
                        accessibilityLabel={`View info and password for ${s.name}`}
                        className="w-5 h-5 rounded-full bg-brand-soft border border-brand-roseborder items-center justify-center shrink-0"
                      >
                        <Text className="text-[11px] font-bold text-brand leading-none">i</Text>
                      </Pressable>
                    </View>
                    <Text className="text-xs text-muted mt-0.5" numberOfLines={1}>
                      ID {s.id} · {s.area} · {s.tier === 'Hostel' ? '7 Days' : 'Mon–Sat'}
                    </Text>
                  </View>
                </View>

                <View className="flex-1">{renderMobileBadge(s)}</View>

                <View className="flex-1 flex-row items-center justify-end gap-2">
                  <Pressable
                    onPress={() => setEditStaff(s)}
                    className="flex-row items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-brand-border"
                  >
                    <Pencil size={13} color={COLORS.muted} />
                    <Text className="text-xs font-semibold text-ink">Edit</Text>
                  </Pressable>
                  {s.removed ? (
                    <Pressable
                      onPress={() => restoreStaff(s.id)}
                      className="px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200"
                    >
                      <Text className="text-xs font-semibold text-emerald-700">Restore</Text>
                    </Pressable>
                  ) : null}
                  <Pressable
                    onPress={() => setDeleteTarget(s)}
                    className="px-3 py-1.5 rounded-full bg-rose-50 border border-rose-200"
                  >
                    <Text className="text-xs font-semibold text-rose-700">− Remove</Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        ) : (
          /* Mobile Stacked Cards */
          <View>
            {filteredStaff.map((s, idx) => (
              <View
                key={s.id}
                className={`p-4 gap-3 ${
                  idx < filteredStaff.length - 1 ? 'border-b border-slate-100' : ''
                }`}
              >
                <View className="flex-row items-start justify-between gap-2">
                  <View className="flex-row items-center gap-3 flex-1 min-w-0">
                    <Avatar
                      initials={s.initials}
                      bg={s.avatarBg}
                      color={s.avatarColor}
                      size="md"
                    />
                    <View className="flex-1 min-w-0">
                      <View className="flex-row items-center gap-1.5">
                        <Text className="text-sm font-bold text-ink" numberOfLines={1}>
                          {s.name}
                        </Text>
                        <Pressable
                          onPress={() => setInfoStaff(s)}
                          className="w-5 h-5 rounded-full bg-brand-soft border border-brand-roseborder items-center justify-center shrink-0"
                        >
                          <Text className="text-[11px] font-bold text-brand leading-none">i</Text>
                        </Pressable>
                      </View>
                      <Text className="text-xs text-muted">ID {s.id}</Text>
                    </View>
                  </View>
                  {renderMobileBadge(s)}
                </View>

                <View className="flex-row items-center gap-2 pt-1">
                  <Pressable
                    onPress={() => setEditStaff(s)}
                    className="flex-1 py-2 rounded-full bg-white border border-brand-border items-center"
                  >
                    <Text className="text-xs font-semibold text-ink">Edit</Text>
                  </Pressable>
                  {s.removed ? (
                    <Pressable
                      onPress={() => restoreStaff(s.id)}
                      className="flex-1 py-2 rounded-full bg-emerald-50 border border-emerald-200 items-center"
                    >
                      <Text className="text-xs font-semibold text-emerald-700">Restore</Text>
                    </Pressable>
                  ) : null}
                  <Pressable
                    onPress={() => setDeleteTarget(s)}
                    className="flex-1 py-2 rounded-full bg-rose-50 border border-rose-200 items-center"
                  >
                    <Text className="text-xs font-semibold text-rose-700">− Remove</Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        )}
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
