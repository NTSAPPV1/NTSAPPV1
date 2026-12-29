import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Eye, EyeOff, X } from 'lucide-react-native';
import { useLibrary } from '../../context/LibraryContext';

export const AddEditStaffModal: React.FC = () => {
  const { staffModalOpen, editingStaff, closeStaffModal, saveStaff } =
    useLibrary();

  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  useEffect(() => {
    if (!staffModalOpen) return;
    if (editingStaff) {
      setName(editingStaff.name);
      setMobile((editingStaff.mobile || '').replace(/\D/g, '').slice(-10));
      setPassword(editingStaff.password || '');
      setConfirmPassword(editingStaff.password || '');
    } else {
      setName('');
      setMobile('');
      setPassword('');
      setConfirmPassword('');
    }
    setShowPass(false);
    setShowConfirmPass(false);
  }, [staffModalOpen, editingStaff]);

  const handleClear = () => {
    setName('');
    setMobile('');
    setPassword('');
    setConfirmPassword('');
  };

  const handleSave = () => {
    saveStaff({
      editingId: editingStaff ? editingStaff.id : null,
      name,
      mobileRaw: mobile,
      password,
      confirmPassword,
    });
  };

  return (
    <Modal
      visible={staffModalOpen}
      transparent
      animationType="fade"
      onRequestClose={closeStaffModal}
    >
      <Pressable
        onPress={closeStaffModal}
        className="flex-1 bg-slate-900/45 items-center justify-center p-4"
      >
        <Pressable
          onPress={(e) => e.stopPropagation()}
          className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-2xl p-6 sm:p-7 max-h-[90%]"
        >
          <View className="flex-row items-start justify-between gap-3 mb-5">
            <View className="flex-1">
              <Text className="text-xl font-extrabold text-slate-900">
                {editingStaff ? 'Edit Staff' : 'Add Staff'}
              </Text>
              <Text className="text-xs text-slate-500 mt-0.5">
                Create a new staff profile and credentials
              </Text>
            </View>
            <Pressable
              onPress={closeStaffModal}
              className="w-9 h-9 rounded-full bg-slate-100 items-center justify-center active:bg-slate-200"
            >
              <X size={16} color="#475569" />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View className="gap-4">
              <View>
                <Text className="text-xs font-bold text-slate-900 mb-1.5">
                  Name <Text className="text-rose-600">*</Text>
                </Text>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Enter staff full name"
                  placeholderTextColor="#94a3b8"
                  className="rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-900 bg-white outline-none"
                />
              </View>

              <View>
                <Text className="text-xs font-bold text-slate-900 mb-1.5">
                  Mobile Number{' '}
                  <Text className="text-slate-400 font-medium">(optional)</Text>
                </Text>
                <TextInput
                  value={mobile}
                  onChangeText={setMobile}
                  keyboardType="phone-pad"
                  maxLength={10}
                  placeholder="10-digit mobile number"
                  placeholderTextColor="#94a3b8"
                  className="rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-900 bg-white outline-none"
                />
              </View>

              <View>
                <Text className="text-xs font-bold text-slate-900 mb-1.5">
                  Password <Text className="text-rose-600">*</Text>
                </Text>
                <View className="relative flex-row items-center">
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPass}
                    placeholder="Create a password"
                    placeholderTextColor="#94a3b8"
                    className="flex-1 rounded-2xl border border-slate-200 pl-4 pr-11 py-3 text-sm text-slate-900 bg-white outline-none"
                  />
                  <Pressable
                    onPress={() => setShowPass((v) => !v)}
                    className="absolute right-3.5 p-1"
                    accessibilityLabel="Toggle password visibility"
                  >
                    {showPass ? (
                      <EyeOff size={16} color="#64748b" />
                    ) : (
                      <Eye size={16} color="#64748b" />
                    )}
                  </Pressable>
                </View>
              </View>

              <View>
                <Text className="text-xs font-bold text-slate-900 mb-1.5">
                  Confirm Password <Text className="text-rose-600">*</Text>
                </Text>
                <View className="relative flex-row items-center">
                  <TextInput
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry={!showConfirmPass}
                    placeholder="Re-enter password"
                    placeholderTextColor="#94a3b8"
                    className="flex-1 rounded-2xl border border-slate-200 pl-4 pr-11 py-3 text-sm text-slate-900 bg-white outline-none"
                  />
                  <Pressable
                    onPress={() => setShowConfirmPass((v) => !v)}
                    className="absolute right-3.5 p-1"
                    accessibilityLabel="Toggle confirm password visibility"
                  >
                    {showConfirmPass ? (
                      <EyeOff size={16} color="#64748b" />
                    ) : (
                      <Eye size={16} color="#64748b" />
                    )}
                  </Pressable>
                </View>
              </View>
            </View>
          </ScrollView>

          <View className="flex-row items-center justify-between pt-5 mt-2">
            <Pressable
              onPress={handleClear}
              className="px-5 py-2.5 rounded-full border border-slate-200 active:bg-slate-50"
            >
              <Text className="text-xs font-bold text-slate-900">Clear</Text>
            </Pressable>

            <View className="flex-row items-center gap-3">
              <Pressable onPress={closeStaffModal} className="px-2 py-2">
                <Text className="text-xs font-bold text-slate-600">Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleSave}
                className="px-6 py-2.5 rounded-full bg-maroon-mid active:bg-maroon-dark shadow-sm"
              >
                <Text className="text-xs font-bold text-white">Save Staff</Text>
              </Pressable>
            </View>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};
