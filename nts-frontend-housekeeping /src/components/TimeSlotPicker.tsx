import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { ChevronDown, ChevronUp } from 'lucide-react-native';

type Meridiem = 'AM' | 'PM';

interface TimeParts {
  hour: string; // 2-digit '01'..'12'
  minute: string; // 2-digit '00'..'59'
  period: Meridiem;
}

const ITEM_HEIGHT = 36; // Inner viewport height inside 38px box with 1px top & bottom border
const BOX_WIDTH = 40;
const HOURS: string[] = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'));
const MINUTES: string[] = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function parseSingleTime(raw: string, fallback: TimeParts): TimeParts {
  const m = raw.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!m) return fallback;
  const h = Number(m[1]);
  const min = Number(m[2]);
  const period: Meridiem = m[3]!.toUpperCase() === 'PM' ? 'PM' : 'AM';
  if (h < 1 || h > 12 || min < 0 || min > 59) return fallback;
  return { hour: pad2(h), minute: pad2(min), period };
}

function parseSlotRange(slot: string): { start: TimeParts; end: TimeParts } {
  const defaultStart: TimeParts = { hour: '09', minute: '00', period: 'AM' };
  const defaultEnd: TimeParts = { hour: '10', minute: '00', period: 'AM' };
  const parts = slot.split(/[–-]/);
  if (parts.length >= 2) {
    return {
      start: parseSingleTime(parts[0]!, defaultStart),
      end: parseSingleTime(parts[1]!, defaultEnd),
    };
  }
  return { start: defaultStart, end: defaultEnd };
}

function formatTimeForValue(t: TimeParts): string {
  const hNum = Math.min(12, Math.max(1, parseInt(t.hour, 10) || 12));
  const mNum = Math.min(59, Math.max(0, parseInt(t.minute, 10) || 0));
  return `${hNum}:${pad2(mNum)} ${t.period}`;
}

function clampIndex(idx: number, length: number): number {
  return Math.max(0, Math.min(length - 1, idx));
}

interface InlineWheelBoxProps {
  options: string[];
  value: string;
  onChange: (next: string) => void;
  accessibilityLabel: string;
}

const InlineWheelBox: React.FC<InlineWheelBoxProps> = ({
  options,
  value,
  onChange,
  accessibilityLabel,
}) => {
  const scrollRef = useRef<ScrollView>(null);
  const wheelHostRef = useRef<View>(null);
  const [active, setActive] = useState(false);

  const selectedIndex = Math.max(0, options.indexOf(value));
  const currentIndexRef = useRef(selectedIndex);
  const onChangeRef = useRef(onChange);
  const optionsRef = useRef(options);
  const wheelAccumRef = useRef(0);
  const settleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ignoreScrollUntilRef = useRef(0);
  const hasLaidOutRef = useRef(false);

  onChangeRef.current = onChange;
  optionsRef.current = options;

  const scrollToIndex = useCallback((idx: number, animated: boolean) => {
    const safeIdx = clampIndex(idx, optionsRef.current.length);
    ignoreScrollUntilRef.current = Date.now() + (animated ? 260 : 80);
    if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
    scrollRef.current?.scrollTo({ y: safeIdx * ITEM_HEIGHT, animated });
  }, []);

  const commitIndex = useCallback((idx: number) => {
    const safeIdx = clampIndex(idx, optionsRef.current.length);
    if (safeIdx !== currentIndexRef.current) {
      currentIndexRef.current = safeIdx;
      const nextVal = optionsRef.current[safeIdx];
      if (nextVal !== undefined) {
        onChangeRef.current(nextVal);
      }
    }
  }, []);

  // Sync scroll position when external value changes
  useEffect(() => {
    if (selectedIndex !== currentIndexRef.current) {
      currentIndexRef.current = selectedIndex;
      if (hasLaidOutRef.current) {
        scrollToIndex(selectedIndex, false);
      }
    }
  }, [selectedIndex, scrollToIndex]);

  // Clear pending timer on unmount
  useEffect(() => {
    return () => {
      if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
    };
  }, []);

  // Web: smooth mouse-wheel stepping (prevents modal scroll) & mouse click-drag scrolling
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const el = wheelHostRef.current as unknown as HTMLElement | null;
    if (!el || typeof el.addEventListener !== 'function') return;

    const getScrollNode = (): HTMLElement | null => {
      const refObj = scrollRef.current as unknown as {
        getScrollableNode?: () => HTMLElement | null;
      } | null;
      if (refObj && typeof refObj.getScrollableNode === 'function') {
        return refObj.getScrollableNode();
      }
      return el.querySelector('div[style*="overflow"]') as HTMLElement | null;
    };

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();

      // Discrete mouse wheel notch (large delta) steps immediately; trackpad accumulates smoothly
      let step = 0;
      if (Math.abs(e.deltaY) >= 40 || e.deltaMode === 1) {
        step = e.deltaY > 0 ? 1 : -1;
        wheelAccumRef.current = 0;
      } else {
        wheelAccumRef.current += e.deltaY;
        if (Math.abs(wheelAccumRef.current) >= 24) {
          step = wheelAccumRef.current > 0 ? 1 : -1;
          wheelAccumRef.current = 0;
        }
      }

      if (step !== 0) {
        const nextIdx = clampIndex(currentIndexRef.current + step, optionsRef.current.length);
        if (nextIdx !== currentIndexRef.current) {
          currentIndexRef.current = nextIdx;
          ignoreScrollUntilRef.current = Date.now() + 260;
          if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
          const nextVal = optionsRef.current[nextIdx];
          if (nextVal !== undefined) onChangeRef.current(nextVal);
          scrollRef.current?.scrollTo({ y: nextIdx * ITEM_HEIGHT, animated: true });
        }
      }
    };

    let dragging = false;
    let startY = 0;
    let startScrollTop = 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const scrollNode = getScrollNode();
      if (!scrollNode) return;
      const dy = e.clientY - startY;
      const maxTop = (optionsRef.current.length - 1) * ITEM_HEIGHT;
      const nextTop = Math.max(0, Math.min(maxTop, startScrollTop - dy));
      scrollNode.scrollTop = nextTop;
      const idx = clampIndex(Math.round(nextTop / ITEM_HEIGHT), optionsRef.current.length);
      commitIndex(idx);
    };

    const handlePointerUp = () => {
      if (!dragging) return;
      dragging = false;
      setActive(false);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      const scrollNode = getScrollNode();
      if (scrollNode) {
        const snappedIdx = clampIndex(
          Math.round(scrollNode.scrollTop / ITEM_HEIGHT),
          optionsRef.current.length
        );
        scrollToIndex(snappedIdx, true);
        commitIndex(snappedIdx);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      const scrollNode = getScrollNode();
      if (!scrollNode) return;
      dragging = true;
      setActive(true);
      startY = e.clientY;
      startScrollTop = scrollNode.scrollTop;
      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', handlePointerUp);
      window.addEventListener('pointercancel', handlePointerUp);
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    el.addEventListener('pointerdown', handlePointerDown);

    return () => {
      el.removeEventListener('wheel', handleWheel);
      el.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [commitIndex, scrollToIndex]);

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (Date.now() < ignoreScrollUntilRef.current) return;
    const offsetY = e.nativeEvent.contentOffset.y;
    if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
    settleTimerRef.current = setTimeout(() => {
      if (Date.now() < ignoreScrollUntilRef.current) return;
      const idx = clampIndex(Math.round(offsetY / ITEM_HEIGHT), optionsRef.current.length);
      commitIndex(idx);
    }, 60);
  };

  const handleScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (Date.now() < ignoreScrollUntilRef.current) return;
    if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
    const idx = clampIndex(
      Math.round(e.nativeEvent.contentOffset.y / ITEM_HEIGHT),
      optionsRef.current.length
    );
    commitIndex(idx);
  };

  const webScrollStyle =
    Platform.OS === 'web'
      ? ({
          scrollSnapType: 'y mandatory',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          cursor: active ? 'grabbing' : 'ns-resize',
          userSelect: 'none',
          WebkitUserSelect: 'none',
        } as never)
      : undefined;

  const webItemStyle =
    Platform.OS === 'web'
      ? ({
          scrollSnapAlign: 'start',
          scrollSnapStop: 'always',
          userSelect: 'none',
          WebkitUserSelect: 'none',
        } as never)
      : undefined;

  return (
    <View
      ref={wheelHostRef}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={`${accessibilityLabel}: ${value}`}
      style={{ width: BOX_WIDTH, height: ITEM_HEIGHT + 2, borderWidth: 1 }}
      className={`rounded-lg bg-white overflow-hidden relative ${
        active ? 'border-brand' : 'border-slate-300'
      }`}
    >
      <ScrollView
        ref={scrollRef}
        nestedScrollEnabled
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_HEIGHT}
        snapToAlignment="start"
        decelerationRate="fast"
        scrollEventThrottle={16}
        contentOffset={{ x: 0, y: selectedIndex * ITEM_HEIGHT }}
        onLayout={() => {
          if (!hasLaidOutRef.current) {
            hasLaidOutRef.current = true;
            scrollToIndex(currentIndexRef.current, false);
          }
        }}
        onScroll={handleScroll}
        onMomentumScrollEnd={handleScrollEnd}
        onScrollEndDrag={handleScrollEnd}
        // @ts-ignore - web utility class hides WebKit scrollbar
        className={Platform.OS === 'web' ? 'no-scrollbar' : undefined}
        style={[{ width: '100%', height: ITEM_HEIGHT }, webScrollStyle]}
      >
        {options.map((opt) => (
          <View
            key={opt}
            style={[{ height: ITEM_HEIGHT }, webItemStyle]}
            className="w-full items-center justify-center"
          >
            <Text selectable={false} className="text-sm font-semibold text-ink">
              {opt}
            </Text>
          </View>
        ))}
      </ScrollView>

      {/* Subtle non-interactive scroll hints inside top/bottom of the box */}
      <View
        pointerEvents="none"
        className="absolute top-[1px] left-0 right-0 items-center opacity-45"
      >
        <ChevronUp size={8} color="#64748B" strokeWidth={2.5} />
      </View>
      <View
        pointerEvents="none"
        className="absolute bottom-[1px] left-0 right-0 items-center opacity-45"
      >
        <ChevronDown size={8} color="#64748B" strokeWidth={2.5} />
      </View>
    </View>
  );
};

interface TimeBoxGroupProps {
  label: string;
  time: TimeParts;
  onChangeHour: (val: string) => void;
  onChangeMinute: (val: string) => void;
  onChangePeriod: (p: Meridiem) => void;
}

const TimeBoxGroup: React.FC<TimeBoxGroupProps> = ({
  label,
  time,
  onChangeHour,
  onChangeMinute,
  onChangePeriod,
}) => {
  return (
    <View className="gap-1">
      <Text className="text-[11px] font-medium text-muted">{label}</Text>
      <View className="flex-row items-center gap-1">
        <InlineWheelBox
          options={HOURS}
          value={time.hour}
          onChange={onChangeHour}
          accessibilityLabel={`${label} hour`}
        />

        <Text className="text-sm font-bold text-slate-500">:</Text>

        <InlineWheelBox
          options={MINUTES}
          value={time.minute}
          onChange={onChangeMinute}
          accessibilityLabel={`${label} minute`}
        />

        <View className="ml-0.5 justify-center gap-0">
          {(['AM', 'PM'] as const).map((p) => {
            const active = time.period === p;
            return (
              <Pressable
                key={p}
                onPress={() => onChangePeriod(p)}
                hitSlop={4}
                accessibilityLabel={`${label} ${p}`}
                className="py-0 px-0.5"
              >
                <Text
                  className={`text-[10px] leading-[14px] ${
                    active ? 'font-bold text-ink' : 'font-medium text-slate-400'
                  }`}
                >
                  {p}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
};

interface TimeSlotPickerProps {
  value: string;
  onChange: (slot: string) => void;
  compact?: boolean;
  error?: string;
}

export const TimeSlotPicker: React.FC<TimeSlotPickerProps> = ({
  value,
  onChange,
  error,
}) => {
  const [start, setStart] = useState<TimeParts>(() => parseSlotRange(value).start);
  const [end, setEnd] = useState<TimeParts>(() => parseSlotRange(value).end);

  // Sync only when external value changes to something different from current formatted state
  useEffect(() => {
    const currentFormatted = `${formatTimeForValue(start)} – ${formatTimeForValue(end)}`;
    if (value && value !== currentFormatted) {
      const parsed = parseSlotRange(value);
      setStart(parsed.start);
      setEnd(parsed.end);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const emit = (nextStart: TimeParts, nextEnd: TimeParts) => {
    onChange(`${formatTimeForValue(nextStart)} – ${formatTimeForValue(nextEnd)}`);
  };

  return (
    <View>
      <View className="flex-row flex-wrap items-end gap-3">
        <TimeBoxGroup
          label="From"
          time={start}
          onChangeHour={(hour) => {
            const next = { ...start, hour };
            setStart(next);
            emit(next, end);
          }}
          onChangeMinute={(minute) => {
            const next = { ...start, minute };
            setStart(next);
            emit(next, end);
          }}
          onChangePeriod={(period) => {
            const next = { ...start, period };
            setStart(next);
            emit(next, end);
          }}
        />

        <TimeBoxGroup
          label="To"
          time={end}
          onChangeHour={(hour) => {
            const next = { ...end, hour };
            setEnd(next);
            emit(start, next);
          }}
          onChangeMinute={(minute) => {
            const next = { ...end, minute };
            setEnd(next);
            emit(start, next);
          }}
          onChangePeriod={(period) => {
            const next = { ...end, period };
            setEnd(next);
            emit(start, next);
          }}
        />
      </View>

      {error ? (
        <Text className="text-xs text-rose-600 mt-1 font-medium">{error}</Text>
      ) : null}
    </View>
  );
};
