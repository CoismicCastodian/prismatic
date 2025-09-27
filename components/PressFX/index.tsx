import React, { ReactNode, useRef } from 'react';
import { Animated, Pressable, StyleProp, ViewStyle, View } from 'react-native';
import * as Haptics from 'expo-haptics';

type Haptic = 'selection' | 'light' | 'medium' | 'heavy' | false;

type Props = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;      // size, radius, base bg
  onPress?: () => void;
  pressedTintAlpha?: number;         // 0..1 overlay (e.g., 0.06 for tiles, 0.15 for +)
  haptic?: Haptic;                   // default: 'selection'
  hitSlop?: number;                  // default: 8
  initialShadow?: { radius: number; opacity: number; elevation?: number };
  pressedShadow?: { radius: number; opacity: number; elevation?: number };
};

export default function PressFX({
  children,
  style,
  onPress,
  pressedTintAlpha = 0,
  haptic = 'selection',
  hitSlop = 8,
  initialShadow = { radius: 12, opacity: 0.22, elevation: 8 },
  pressedShadow = { radius: 6, opacity: 0.12, elevation: 4 },
}: Props) {
  // One animated value drives scale/translate/tint (native driver).
  const press = useRef(new Animated.Value(0)).current;

  // Shadow animates on JS (not supported by native driver).
  const shadowRadius = useRef(new Animated.Value(initialShadow.radius)).current;
  const shadowOpacity = useRef(new Animated.Value(initialShadow.opacity)).current;
  const elevation = useRef(new Animated.Value(initialShadow.elevation ?? 8)).current;

  const scale = press.interpolate({ inputRange: [0, 1], outputRange: [1, 0.96] });
  const translateY = press.interpolate({ inputRange: [0, 1], outputRange: [0, 2] });
  const tintOpacity = press.interpolate({ inputRange: [0, 1], outputRange: [0, pressedTintAlpha] });

  const onPressIn = () => {
    // haptic first for instant feel
    if (haptic) {
      if (haptic === 'selection') Haptics.selectionAsync();
      else if (haptic === 'light') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      else if (haptic === 'medium') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      else Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }
    Animated.spring(press, { toValue: 1, useNativeDriver: false, friction: 6, tension: 160 }).start();
    Animated.parallel([
      Animated.timing(shadowRadius, { toValue: pressedShadow.radius, duration: 110, useNativeDriver: false }),
      Animated.timing(shadowOpacity, { toValue: pressedShadow.opacity, duration: 110, useNativeDriver: false }),
      Animated.timing(elevation, { toValue: pressedShadow.elevation ?? 4, duration: 110, useNativeDriver: false }),
    ]).start();
  };

  const onPressOut = () => {
    Animated.spring(press, { toValue: 0, useNativeDriver: false, friction: 6, tension: 160 }).start();
    Animated.parallel([
      Animated.timing(shadowRadius, { toValue: initialShadow.radius, duration: 110, useNativeDriver: false }),
      Animated.timing(shadowOpacity, { toValue: initialShadow.opacity, duration: 110, useNativeDriver: false }),
      Animated.timing(elevation, { toValue: initialShadow.elevation ?? 8, duration: 110, useNativeDriver: false }),
    ]).start();
  };

  return (
    <Animated.View
      style={[
        style,
        {
          transform: [{ scale }, { translateY }],
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 8 },
          // @ts-ignore Animated.Value is fine here
          shadowRadius,
          // @ts-ignore
          shadowOpacity,
          // @ts-ignore Android elevation can be animated as number
          elevation,
        },
      ]}
    >
      <Pressable hitSlop={hitSlop} onPressIn={onPressIn} onPressOut={onPressOut} onPress={onPress}>
        {/* content */}
        <View>
          {children}
          {/* tint overlay */}
          <Animated.View
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 0,
              bottom: 0,
              backgroundColor: '#ffffff',
              // @ts-ignore
              opacity: tintOpacity,
              borderRadius: 999, // inherits parent rounding visually; override in parent if needed
            }}
          />
        </View>
      </Pressable>
    </Animated.View>
  );
}