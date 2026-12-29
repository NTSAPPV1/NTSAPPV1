import React, { useMemo } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import {
  ArrowLeft,
  Pencil,
  Phone,
  Search,
  UserPlus,
} from 'lucide-react-native';
import { useLibrary } from '../context/LibraryContext';
import { useResponsive } from '../hooks/useResponsive';

export const ManageStaffScreen: React.FC = () => {
  const {
    state,
    setTopTab,
    manageSearchQuery,
    setManageSearchQuery,
    manageFilter,
    setManageFilter,
    openAddStaffModal,
    openEditStaffModal,
    toggleRemoveStaff,
    showToast,
  } = useLibrary();

  const { isMobile, isDesktop } = useResponsive();

  const totalCount = state.staff.length;
  const onRosterCount = state.staff.filter((s) => !s.removed).length;
  const removedCount = state.staff.filter((s) => s.removed).length;

  const filtered = useMemo(() => {
    const q = manageSearchQuery.trim().toLowerCase();
    return state.staff.filter((s) => {
      const matchTab = manageFilter === 'All' ? !s.removed : s.removed;
      const matchQ =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        (s.mobile || '').toLowerCase().includes(q);
      return matchTab && matchQ;
    });
  }, [state.staff, manageFilter, manageSearchQuery]);

  return (
    <View className="gap-5">
      {/* Header */}
      <View>
        <Pressable
          onPress={() => setTopTab('roster')}
          className="self-start flex-row items-center gap-1.5 mb-2"
        >
          <ArrowLeft size={14} color="#800020" />
          <Text className="text-xs font-semibold text-maroon">
            Back to Overview
          </Text>
        </Pressable>

        <Text className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          Manage Staff
        </Text>
        <Text className="text-sm text-slate-500 mt-0.5">
          Add new staff members, inspect credentials, edit details, and control
          daily roster membership.
        </Text>
      </View>

      {/* Toolbar */}
      <View
        className={`bg-white rounded-2xl border border-slate-200 p-4 gap-4 shadow-sm ${
          isDesktop ? 'flex-row items-center justify-between' : 'flex-col'
        }`}
      >
        <View className="flex-row flex-wrap items-center gap-2.5">
          <Pressable
            onPress={openAddStaffModal}
            className="px-5 py-2.5 rounded-full bg-maroon-mid active:bg-maroon-dark flex-row items-center gap-2 shadow-sm"
          >
            <UserPlus size={15} color="#ffffff" />
            <Text className="text-white text-xs font-bold">Add Staff</Text>
          </Pressable>

          {!isMobile ? <View className="h-6 w-px bg-slate-200" /> : null}

          <View className="px-3 py-1 rounded-full bg-slate-100">
            <Text className="text-xs font-semibold text-slate-700">
              Total: {totalCount}
            </Text>
          </View>
          <View className="px-3 py-1 rounded-full bg-emerald-50">
            <Text className="text-xs font-semibold text-emerald-700">
              On Roster: {onRosterCount}
            </Text>
          </View>
          <View className="px-3 py-1 rounded-full bg-maroon-light">
            <Text className="text-xs font-semibold text-rose-700">
              Removed: {removedCount}
            </Text>
          </View>
        </View>

        <View className="flex-row flex-wrap items-center gap-2.5">
          <View
            className={`flex-row items-center rounded-full border border-slate-200 px-3.5 bg-white ${
              isMobile ? 'flex-1 min-w-[180px]' : 'w-64'
            }`}
          >
            <Search size={15} color="#94a3b8" />
            <TextInput
              value={manageSearchQuery}
              onChangeText={setManageSearchQuery}
              placeholder="Search by name, ID, mobile..."
              placeholderTextColor="#94a3b8"
              className="flex-1 ml-2 py-2 text-xs text-slate-900 outline-none"
            />
          </View>

          <View className="flex-row bg-slate-100 p-1 rounded-full border border-slate-200">
            <Pressable
              onPress={() => setManageFilter('All')}
              className={`px-3.5 py-1 rounded-full ${
                manageFilter === 'All' ? 'bg-white shadow-sm' : ''
              }`}
            >
              <Text
                className={`text-xs font-semibold ${
                  manageFilter === 'All' ? 'text-slate-900' : 'text-slate-500'
                }`}
              >
                All
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setManageFilter('Removed')}
              className={`px-3.5 py-1 rounded-full ${
                manageFilter === 'Removed' ? 'bg-white shadow-sm' : ''
              }`}
            >
              <Text
                className={`text-xs font-semibold ${
                  manageFilter === 'Removed' ? 'text-maroon' : 'text-slate-500'
                }`}
              >
                Removed
              </Text>
            </Pressable>
          </View>
        </View>
      </View>

      {/* Staff List / Table */}
      <View className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {filtered.length === 0 ? (
          <View className="py-14 px-6 items-center">
            <Text className="text-sm font-medium text-slate-500 text-center">
              No staff members found matching your search.
            </Text>
          </View>
        ) : (
          <View>
            {!isMobile ? (
              <View className="flex-row items-center px-6 py-3.5 bg-slate-50 border-b border-slate-200">
                <Text className="flex-[1.5] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Name
                </Text>
                <Text className="flex-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Mobile
                </Text>
                <Text className="w-[190px] text-right text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Actions
                </Text>
              </View>
            ) : null}

            {filtered.map((s, idx) => (
              <View
                key={s.id}
                className={`px-4 sm:px-6 py-4 ${
                  idx < filtered.length - 1 ? 'border-b border-slate-200' : ''
                } ${
                  isMobile
                    ? 'flex-col gap-3'
                    : 'flex-row items-center justify-between gap-4'
                }`}
              >
                {/* Name + Password info */}
                <View
                  className={`flex-row items-center gap-3.5 ${
                    isMobile ? '' : 'flex-[1.5] min-w-0'
                  }`}
                >
                  <View
                    style={{ backgroundColor: s.avatarBg }}
                    className="w-10 h-10 rounded-full items-center justify-center shrink-0"
                  >
                    <Text
                      style={{ color: s.avatarText }}
                      className="font-bold text-xs"
                    >
                      {s.initials}
                    </Text>
                  </View>

                  <View className="flex-1 min-w-0">
                    <View className="flex-row items-center gap-2 flex-wrap">
                      <Text className="text-sm font-bold text-slate-900">
                        {s.name}
                      </Text>
                      <Pressable
                        onPress={() =>
                          showToast(`Password: ${s.password || '****'}`)
                        }
                        className="w-5 h-5 rounded-full bg-maroon-light items-center justify-center"
                        accessibilityLabel="View password"
                      >
                        <Text className="text-maroon text-[10px] font-bold">
                          i
                        </Text>
                      </Pressable>
                    </View>
                    <Text className="text-xs text-slate-500">
                      ID {s.code} · {s.area} · {s.shift}
                    </Text>
                  </View>
                </View>

                {/* Mobile */}
                <View
                  className={`flex-row items-center gap-2.5 ${
                    isMobile ? '' : 'flex-1'
                  }`}
                >
                  <View className="w-8 h-8 rounded-full bg-emerald-50 items-center justify-center">
                    <Phone size={15} color="#059669" />
                  </View>
                  <Text className="text-sm font-medium text-slate-700">
                    {s.mobile || '—'}
                  </Text>
                </View>

                {/* Actions */}
                <View
                  className={`flex-row items-center gap-2 ${
                    isMobile ? 'self-end' : 'w-[190px] justify-end'
                  }`}
                >
                  <Pressable
                    onPress={() => openEditStaffModal(s.id)}
                    className="px-3.5 py-1.5 rounded-full border border-slate-200 active:bg-slate-100 flex-row items-center gap-1.5"
                  >
                    <Pencil size={13} color="#334155" />
                    <Text className="text-xs font-semibold text-slate-700">
                      Edit
                    </Text>
                  </Pressable>

                  {s.removed ? (
                    <Pressable
                      onPress={() => toggleRemoveStaff(s.id, false)}
                      className="px-3.5 py-1.5 rounded-full border border-emerald-200 bg-emerald-50 active:bg-emerald-100"
                    >
                      <Text className="text-xs font-semibold text-emerald-700">
                        + Restore
                      </Text>
                    </Pressable>
                  ) : (
                    <Pressable
                      onPress={() => toggleRemoveStaff(s.id, true)}
                      className="px-3.5 py-1.5 rounded-full border border-rose-200 bg-maroon-light active:bg-rose-100"
                    >
                      <Text className="text-xs font-semibold text-rose-700">
                        – Remove
                      </Text>
                    </Pressable>
                  )}
                </View>
              </View>
            ))}
          </View>
        )}
      </View>
    </View>
  );
};
