import React, { useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';
import { Check, Clock, Minus, Plus, X } from 'lucide-react-native';

type Meridiem = 'AM' | 'PM';
type ClockStep = 'hour' | 'minute';
type RangeTarget = 'start' | 'end';

interface TimeParts {
  hour: number; // 1..12
  minute: number; // 0..59
  period: Meridiem;
}

const DIAL_SIZE = 248;
const DIAL_CENTER = DIAL_SIZE / 2;
const NUMBER_RADIUS = 92;
const NODE_SIZE = 40;
const CLOCK_HOURS = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const CLOCK_MINUTES = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function parseSingleTime(raw: string, fallback: TimeParts): TimeParts {
  const m = raw.trim().match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!m) return fallback;
  const h = Number(m[1]);
  const min = Number(m[2]);
  const period: Meridiem = m[3]!.toUpperCase() === 'PM' ? 'PM' : 'AM';
  if (h < 1 || h > 12 || min < 0 || min > 59) return fallback;
  return { hour: h, minute: min, period };
}

function addMinutes(base: TimeParts, deltaMins: number): TimeParts {
  const base24Hour = (base.hour % 12) + (base.period === 'PM' ? 12 : 0);
  const totalMins = (base24Hour * 60 + base.minute + deltaMins + 1440) % 1440;
  const h24 = Math.floor(totalMins / 60);
  const min = totalMins % 60;
  const period: Meridiem = h24 >= 12 ? 'PM' : 'AM';
  const hour = h24 % 12 === 0 ? 12 : h24 % 12;
  return { hour, minute: min, period };
}

function parseSlotRange(slot: string): { start: TimeParts; end: TimeParts } {
  const defaultStart: TimeParts = { hour: 9, minute: 0, period: 'AM' };
  const defaultEnd: TimeParts = { hour: 10, minute: 0, period: 'AM' };
  const parts = slot.split(/[–-]/);
  if (parts.length >= 2) {
    return {
      start: parseSingleTime(parts[0]!, defaultStart),
      end: parseSingleTime(parts[1]!, defaultEnd),
    };
  }
  const singleMatch = slot.trim().match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (singleMatch) {
    const start = parseSingleTime(slot, defaultStart);
    return { start, end: addMinutes(start, 60) };
  }
  return { start: defaultStart, end: defaultEnd };
}

function formatTime(t: TimeParts): string {
  const hNum = Math.min(12, Math.max(1, t.hour));
  const mNum = Math.min(59, Math.max(0, t.minute));
  return `${hNum}:${pad2(mNum)} ${t.period}`;
}

function getDialCoords(indexOnDial: number, radius: number = NUMBER_RADIUS) {
  const angleRad = ((indexOnDial * 30 - 90) * Math.PI) / 180;
  return {
    x: DIAL_CENTER + radius * Math.cos(angleRad),
    y: DIAL_CENTER + radius * Math.sin(angleRad),
  };
}

interface TimeSlotPickerProps {
  value: string;
  onChange: (slot: string) => void;
  mode?: 'range' | 'single';
  compact?: boolean;
  error?: string;
}

export const TimeSlotPicker: React.FC<TimeSlotPickerProps> = ({
  value,
  onChange,
  mode = 'range',
  compact = false,
  error,
}) => {
  const [start, setStart] = useState<TimeParts>(() =>
    mode === 'single'
      ? parseSingleTime(value, { hour: 2, minute: 15, period: 'PM' })
      : parseSlotRange(value).start
  );
  const [end, setEnd] = useState<TimeParts>(() => parseSlotRange(value).end);

  const [modalOpen, setModalOpen] = useState(false);
  const [activeTarget, setActiveTarget] = useState<RangeTarget>('start');
  const [step, setStep] = useState<ClockStep>('hour');
  const [draftStart, setDraftStart] = useState<TimeParts>(start);
  const [draftEnd, setDraftEnd] = useState<TimeParts>(end);

  useEffect(() => {
    if (mode === 'single') {
      const parsed = parseSingleTime(value, start);
      if (value && formatTime(parsed) !== formatTime(start)) {
        setStart(parsed);
      }
      return;
    }
    const parsedRange = parseSlotRange(value);
    const currentFormatted = `${formatTime(start)} – ${formatTime(end)}`;
    if (value && value !== currentFormatted) {
      setStart(parsedRange.start);
      setEnd(parsedRange.end);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, mode]);

  const openClock = (target: RangeTarget) => {
    setDraftStart(start);
    setDraftEnd(end);
    setActiveTarget(target);
    setStep('hour');
    setModalOpen(true);
  };

  const editingTime = activeTarget === 'start' ? draftStart : draftEnd;

  const setEditingTime = (updater: (prev: TimeParts) => TimeParts) => {
    if (activeTarget === 'start') {
      setDraftStart((prev) => updater(prev));
    } else {
      setDraftEnd((prev) => updater(prev));
    }
  };

  const handleApply = () => {
    setStart(draftStart);
    setEnd(draftEnd);
    if (mode === 'single') {
      onChange(formatTime(draftStart));
    } else {
      onChange(`${formatTime(draftStart)} – ${formatTime(draftEnd)}`);
    }
    setModalOpen(false);
  };

  const handPosition = useMemo(() => {
    if (step === 'hour') {
      const idx = editingTime.hour % 12; // 12 -> 0, 1..11 -> 1..11
      return getDialCoords(idx, NUMBER_RADIUS);
    }
    const angleDeg = editingTime.minute * 6 - 90;
    const angleRad = (angleDeg * Math.PI) / 180;
    return {
      x: DIAL_CENTER + NUMBER_RADIUS * Math.cos(angleRad),
      y: DIAL_CENTER + NUMBER_RADIUS * Math.sin(angleRad),
    };
  }, [editingTime.hour, editingTime.minute, step]);

  const tickMarks = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => {
        const inner = getDialCoords(i, 111);
        const outer = getDialCoords(i, 117);
        return { x1: inner.x, y1: inner.y, x2: outer.x, y2: outer.y };
      }),
    []
  );

  const isExact5Min = step === 'minute' && editingTime.minute % 5 === 0;

  return (
    <View>
      {mode === 'single' ? (
        <Pressable
          onPress={() => openClock('start')}
          accessibilityLabel={`Select time: ${value || formatTime(start)}`}
          className={`flex-row items-center justify-between rounded-xl border bg-white ${
            compact ? 'px-3 py-2' : 'px-3.5 py-2.5'
          } ${error ? 'border-rose-500' : 'border-slate-200'}`}
        >
          <View className="flex-row items-center gap-2">
            <View className="w-7 h-7 rounded-lg bg-maroon-soft border border-maroon-border items-center justify-center">
              <Clock size={14} color="#7b0323" />
            </View>
            <Text className="text-sm font-bold text-slate-900">
              {value ? value : formatTime(start)}
            </Text>
          </View>
          <Text className="text-[11px] font-semibold text-maroon">Clock</Text>
        </Pressable>
      ) : (
        <View className="flex-row flex-wrap items-center gap-2.5">
          <Pressable
            onPress={() => openClock('start')}
            accessibilityLabel={`Select start time: ${formatTime(start)}`}
            className="flex-1 min-w-[140px] flex-row items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2.5"
          >
            <View className="flex-row items-center gap-2">
              <View className="w-7 h-7 rounded-lg bg-maroon-soft border border-maroon-border items-center justify-center">
                <Clock size={14} color="#7b0323" />
              </View>
              <View>
                <Text className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  From
                </Text>
                <Text className="text-sm font-bold text-slate-900">{formatTime(start)}</Text>
              </View>
            </View>
          </Pressable>

          <Text className="text-sm font-bold text-slate-400">→</Text>

          <Pressable
            onPress={() => openClock('end')}
            accessibilityLabel={`Select end time: ${formatTime(end)}`}
            className="flex-1 min-w-[140px] flex-row items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2.5"
          >
            <View className="flex-row items-center gap-2">
              <View className="w-7 h-7 rounded-lg bg-maroon-soft border border-maroon-border items-center justify-center">
                <Clock size={14} color="#7b0323" />
              </View>
              <View>
                <Text className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  To
                </Text>
                <Text className="text-sm font-bold text-slate-900">{formatTime(end)}</Text>
              </View>
            </View>
          </Pressable>
        </View>
      )}

      {error ? <Text className="text-xs font-medium text-rose-600 mt-1">{error}</Text> : null}

      <Modal visible={modalOpen} transparent animationType="fade" onRequestClose={() => setModalOpen(false)}>
        <View className="flex-1 bg-slate-900/50 items-center justify-center p-4">
          <Pressable onPress={() => setModalOpen(false)} className="absolute inset-0" />
          <View
            className="w-full max-w-[360px] bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xl"
            style={{ backgroundColor: '#FFFFFF' }}
          >
            {/* Header */}
            <View className="px-5 py-3.5 border-b border-slate-100 flex-row items-center justify-between bg-white">
              <View className="flex-row items-center gap-2">
                <View className="w-7 h-7 rounded-lg bg-maroon-soft border border-maroon-border items-center justify-center">
                  <Clock size={15} color="#7b0323" />
                </View>
                <Text className="text-sm font-bold text-slate-900">
                  {mode === 'single' ? 'Select Time' : 'Select Time Window'}
                </Text>
              </View>
              <Pressable
                onPress={() => setModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center"
              >
                <X size={16} color="#475569" />
              </Pressable>
            </View>

            <View className="p-5 gap-4 items-center">
              {/* From / To tabs in range mode */}
              {mode === 'range' ? (
                <View className="w-full flex-row gap-2 bg-slate-100 p-1 rounded-xl">
                  {(['start', 'end'] as const).map((tKey) => {
                    const active = activeTarget === tKey;
                    const tObj = tKey === 'start' ? draftStart : draftEnd;
                    return (
                      <Pressable
                        key={tKey}
                        onPress={() => {
                          setActiveTarget(tKey);
                          setStep('hour');
                        }}
                        className={`flex-1 py-2 px-3 rounded-lg items-center ${
                          active ? 'bg-white border border-slate-200' : ''
                        }`}
                      >
                        <Text className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          {tKey === 'start' ? 'From' : 'To'}
                        </Text>
                        <Text
                          className={`text-sm font-bold ${
                            active ? 'text-maroon' : 'text-slate-700'
                          }`}
                        >
                          {formatTime(tObj)}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ) : null}

              {/* Big Digital Readout + AM/PM Switcher */}
              <View className="flex-row items-center justify-center gap-2.5">
                <Pressable
                  onPress={() => setStep('hour')}
                  className={`px-4 py-2 rounded-xl border ${
                    step === 'hour'
                      ? 'bg-maroon-soft border-maroon-border'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <Text
                    className={`text-3xl font-bold ${
                      step === 'hour' ? 'text-maroon' : 'text-slate-800'
                    }`}
                  >
                    {pad2(editingTime.hour)}
                  </Text>
                </Pressable>

                <Text className="text-3xl font-bold text-slate-400">:</Text>

                <Pressable
                  onPress={() => setStep('minute')}
                  className={`px-4 py-2 rounded-xl border ${
                    step === 'minute'
                      ? 'bg-maroon-soft border-maroon-border'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <Text
                    className={`text-3xl font-bold ${
                      step === 'minute' ? 'text-maroon' : 'text-slate-800'
                    }`}
                  >
                    {pad2(editingTime.minute)}
                  </Text>
                </Pressable>

                <View className="ml-1 rounded-xl border border-slate-200 overflow-hidden bg-slate-50">
                  {(['AM', 'PM'] as const).map((p) => {
                    const active = editingTime.period === p;
                    return (
                      <Pressable
                        key={p}
                        onPress={() => setEditingTime((prev) => ({ ...prev, period: p }))}
                        className={`px-3 py-1.5 ${active ? 'bg-maroon' : 'bg-transparent'}`}
                      >
                        <Text
                          className={`text-xs font-bold ${
                            active ? 'text-white' : 'text-slate-600'
                          }`}
                        >
                          {p}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Analog Clock Face */}
              <View
                style={{ width: DIAL_SIZE, height: DIAL_SIZE }}
                className="relative items-center justify-center"
              >
                <Svg
                  width={DIAL_SIZE}
                  height={DIAL_SIZE}
                  style={{ position: 'absolute', top: 0, left: 0 }}
                >
                  <Circle
                    cx={DIAL_CENTER}
                    cy={DIAL_CENTER}
                    r={121}
                    fill="#f8fafc"
                    stroke="#e2e8f0"
                    strokeWidth={1.5}
                  />
                  {tickMarks.map((tm, idx) => (
                    <Line
                      key={idx}
                      x1={tm.x1}
                      y1={tm.y1}
                      x2={tm.x2}
                      y2={tm.y2}
                      stroke="#cbd5e1"
                      strokeWidth={1.5}
                      strokeLinecap="round"
                    />
                  ))}
                  <Line
                    x1={DIAL_CENTER}
                    y1={DIAL_CENTER}
                    x2={handPosition.x}
                    y2={handPosition.y}
                    stroke="#7b0323"
                    strokeWidth={2.5}
                    strokeLinecap="round"
                  />
                  <Circle cx={DIAL_CENTER} cy={DIAL_CENTER} r={4.5} fill="#7b0323" />
                  <Circle
                    cx={handPosition.x}
                    cy={handPosition.y}
                    r={step === 'hour' || isExact5Min ? 20 : 12}
                    fill="#7b0323"
                  />
                </Svg>

                {step === 'hour'
                  ? CLOCK_HOURS.map((hr, idx) => {
                      const pos = getDialCoords(idx, NUMBER_RADIUS);
                      const selected = editingTime.hour === hr;
                      return (
                        <Pressable
                          key={hr}
                          onPress={() => {
                            setEditingTime((prev) => ({ ...prev, hour: hr }));
                            setStep('minute');
                          }}
                          accessibilityLabel={`Select ${hr} o'clock`}
                          style={{
                            position: 'absolute',
                            left: pos.x - NODE_SIZE / 2,
                            top: pos.y - NODE_SIZE / 2,
                            width: NODE_SIZE,
                            height: NODE_SIZE,
                            borderRadius: NODE_SIZE / 2,
                          }}
                          className="items-center justify-center"
                        >
                          <Text
                            className={`text-[15px] font-bold ${
                              selected ? 'text-white' : 'text-slate-800'
                            }`}
                          >
                            {hr}
                          </Text>
                        </Pressable>
                      );
                    })
                  : CLOCK_MINUTES.map((min, idx) => {
                      const pos = getDialCoords(idx, NUMBER_RADIUS);
                      const selected = editingTime.minute === min;
                      return (
                        <Pressable
                          key={min}
                          onPress={() => setEditingTime((prev) => ({ ...prev, minute: min }))}
                          accessibilityLabel={`Select ${pad2(min)} minutes`}
                          style={{
                            position: 'absolute',
                            left: pos.x - NODE_SIZE / 2,
                            top: pos.y - NODE_SIZE / 2,
                            width: NODE_SIZE,
                            height: NODE_SIZE,
                            borderRadius: NODE_SIZE / 2,
                          }}
                          className="items-center justify-center"
                        >
                          <Text
                            className={`text-[14px] font-bold ${
                              selected ? 'text-white' : 'text-slate-800'
                            }`}
                          >
                            {pad2(min)}
                          </Text>
                        </Pressable>
                      );
                    })}
              </View>

              {/* Fine Minute Control or Range Quick Presets */}
              {step === 'minute' ? (
                <View className="flex-row items-center gap-2">
                  <Pressable
                    onPress={() =>
                      setEditingTime((prev) => ({
                        ...prev,
                        minute: (prev.minute + 59) % 60,
                      }))
                    }
                    className="flex-row items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 border border-slate-200"
                  >
                    <Minus size={12} color="#334155" />
                    <Text className="text-xs font-bold text-slate-700">1m</Text>
                  </Pressable>
                  {[0, 15, 30, 45].map((mPreset) => {
                    const active = editingTime.minute === mPreset;
                    return (
                      <Pressable
                        key={mPreset}
                        onPress={() =>
                          setEditingTime((prev) => ({ ...prev, minute: mPreset }))
                        }
                        className={`px-2.5 py-1.5 rounded-lg border ${
                          active
                            ? 'bg-maroon-soft border-maroon-border'
                            : 'bg-white border-slate-200'
                        }`}
                      >
                        <Text
                          className={`text-xs font-bold ${
                            active ? 'text-maroon' : 'text-slate-600'
                          }`}
                        >
                          :{pad2(mPreset)}
                        </Text>
                      </Pressable>
                    );
                  })}
                  <Pressable
                    onPress={() =>
                      setEditingTime((prev) => ({
                        ...prev,
                        minute: (prev.minute + 1) % 60,
                      }))
                    }
                    className="flex-row items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 border border-slate-200"
                  >
                    <Plus size={12} color="#334155" />
                    <Text className="text-xs font-bold text-slate-700">1m</Text>
                  </Pressable>
                </View>
              ) : mode === 'range' ? (
                <View className="flex-row items-center gap-1.5 flex-wrap justify-center">
                  <Text className="text-[11px] font-semibold text-slate-400 mr-1">
                    Duration:
                  </Text>
                  {[
                    { label: '+30m', mins: 30 },
                    { label: '+1h', mins: 60 },
                    { label: '+2h', mins: 120 },
                    { label: '+4h', mins: 240 },
                  ].map((d) => (
                    <Pressable
                      key={d.label}
                      onPress={() => {
                        setDraftEnd(addMinutes(draftStart, d.mins));
                      }}
                      className="px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200"
                    >
                      <Text className="text-xs font-bold text-slate-700">{d.label}</Text>
                    </Pressable>
                  ))}
                </View>
              ) : null}

              {/* Footer Actions */}
              <View className="w-full flex-row items-center justify-between pt-3 border-t border-slate-100">
                <Text className="text-xs font-semibold text-slate-500">
                  {step === 'hour' ? 'Tap hour on dial' : 'Tap minute on dial'}
                </Text>
                <View className="flex-row gap-2">
                  <Pressable
                    onPress={() => setModalOpen(false)}
                    className="px-4 py-2 rounded-xl bg-slate-100 border border-slate-200"
                  >
                    <Text className="text-xs font-bold text-slate-700">Cancel</Text>
                  </Pressable>
                  <Pressable
                    onPress={handleApply}
                    className="px-4 py-2 rounded-xl bg-maroon flex-row items-center gap-1.5"
                  >
                    <Check size={14} color="#FFFFFF" />
                    <Text className="text-xs font-bold text-white">Done</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};
