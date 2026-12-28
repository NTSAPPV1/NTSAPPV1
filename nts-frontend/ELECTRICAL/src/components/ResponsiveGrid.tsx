import React from 'react';
import { View } from 'react-native';

interface ResponsiveGridProps<T> {
  items: readonly T[];
  columns: 1 | 2 | 3 | 4 | 5;
  keyExtractor: (item: T, index: number) => string;
  renderItem: (item: T, index: number) => React.ReactNode;
  gapClassName?: string;
}

/**
 * Renders items in uniform equal-width, equal-height rows using flex-1 columns
 * so left/right card edges stay aligned on mobile, tablet, and desktop.
 */
export function ResponsiveGrid<T>({
  items,
  columns,
  keyExtractor,
  renderItem,
  gapClassName = 'gap-4',
}: ResponsiveGridProps<T>): React.ReactElement {
  if (columns === 1) {
    return (
      <View className={`w-full min-w-0 ${gapClassName}`}>
        {items.map((item, idx) => (
          <View key={keyExtractor(item, idx)} className="w-full min-w-0">
            {renderItem(item, idx)}
          </View>
        ))}
      </View>
    );
  }

  const rows: Array<Array<{ item: T; index: number }>> = [];
  for (let i = 0; i < items.length; i += columns) {
    const slice: Array<{ item: T; index: number }> = [];
    for (let j = 0; j < columns && i + j < items.length; j++) {
      slice.push({ item: items[i + j]!, index: i + j });
    }
    rows.push(slice);
  }

  return (
    <View className={`w-full min-w-0 ${gapClassName}`}>
      {rows.map((row, rIdx) => {
        const missing = columns - row.length;
        return (
          <View key={`row_${rIdx}`} className={`w-full flex-row items-stretch ${gapClassName}`}>
            {row.map(({ item, index }) => (
              <View key={keyExtractor(item, index)} className="flex-1 min-w-0">
                {renderItem(item, index)}
              </View>
            ))}
            {Array.from({ length: missing }).map((_, sIdx) => (
              <View key={`spacer_${rIdx}_${sIdx}`} className="flex-1 min-w-0" />
            ))}
          </View>
        );
      })}
    </View>
  );
}
