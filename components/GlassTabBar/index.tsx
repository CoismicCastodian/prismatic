// components/GlassTabBar/index.tsx
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import React from "react";
import { Dimensions, Image, Pressable, StyleSheet, View } from "react-native";
import PressFX from '../PressFX';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get("window");

const INACTIVE_OPACITY = 1; // <- full strength

/* ──────────────── ASSETS (exact filenames) ──────────────── */
const A = {
  pad: require("./assets/pad.png"),
  plus: require("./assets/plus.png"),

  spirituality: require("../../app/(tabs)/spirituality/assets/Spirituality.png"),
  exercise: require("../../app/(tabs)/exercise/assets/Exercise.png"),
  nutrition: require("../../app/(tabs)/nutrition/assets/Nutrition.png"),
  journal: require("../../app/(tabs)/journal/assets/Journal.png"),
};

/* ──────────────── PAD: screen-relative (edit freely) ────────────────
   x,y   -> center of pad in SCREEN space (0..1)  (0 = left/bottom, 1 = right/top)
   widthFrac -> pad width vs screen width
   xScale/yScale -> independent width/height scaling
*/
const PAD = {
  x: 0.5,
  y: -0.02, // raise this to lift the pad up the screen (e.g., 0.10 = higher)
  widthFrac: 0.92, // 0.92 * screen width
  baseHeight: 88, // px
  xScale: 1.0, // width multiplier
  yScale: 1.2, // height multiplier
  capInsets: { top: 10, left: 28, bottom: 10, right: 28 }, // keep corners round
};

/* ──────────────── PLUS: pad-relative (0..1) ──────────────── */
const PLUS = { x: 0.5, y: 0.45, size: 75, scale: 1.0 };

/* ──────────────── ICONS: pad-relative (0..1) ──────────────── */
const ICONS = [
  {
    route: "spirituality",
    img: A.spirituality,
    x: 0.125,
    y: -0.43,
    size: 80,
    scale: 1.0,
  },
  {
    route: "exercise",
    img: A.exercise,
    x: 0.375,
    y: -0.43,
    size: 80,
    scale: 1.0,
  },
  {
    route: "nutrition",
    img: A.nutrition,
    x: 0.625,
    y: -0.43,
    size: 80,
    scale: 1.0,
  },
  {
    route: "journal",
    img: A.journal,
    x: 0.875,
    y: -0.43,
    size: 80,
    scale: 1.0,
  },
] as const;

export default function GlassTabBar({ state }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const current = state.routeNames[state.index];

  // ── PAD geometry (computed from screen + PAD knobs)
  const padW = Math.round(SCREEN_W * PAD.widthFrac * PAD.xScale);
  const padH = Math.round(PAD.baseHeight * PAD.yScale);
  const padLeft = Math.round(SCREEN_W * PAD.x - padW / 2);
  const padBottom = Math.round(insets.bottom + SCREEN_H * PAD.y);

  // Convert pad-relative (x,y,size) → absolute {left,bottom}
  const placeInPad = (x: number, y: number, sizePx: number) => {
    const left = padLeft + padW * x - sizePx / 2;
    const bottom = padBottom + padH * (1 - y) - sizePx / 2; // y=0 top edge
    return { left: Math.round(left), bottom: Math.round(bottom) };
  };

  // Ensure the bar reserves enough height for touch area
  const barHeight = padBottom + padH;

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { height: barHeight }]}>
      {/* 1) Glass pad */}
      <Image
        source={A.pad}
        style={[
          styles.padImg,
          { left: padLeft, width: padW, height: padH, bottom: padBottom },
        ]}
        resizeMode="stretch"
        capInsets={PAD.capInsets}
      />

      {/* 2) Icons */}
      {ICONS.map(({ route, img, x, y, size, scale }) => {
        const s = size * scale;
        const { left, bottom } = placeInPad(x, y, s);
        const focused = current === route;
        return (
          <PressFX
            key={route}
            style={[styles.absCenter, { left, bottom, width: s, height: s }]}
            pressedTintAlpha={0.06}
            haptic="selection"
            onPress={() => router.navigate(`/${route}`)}
            hitSlop={12}
          >
            <View style={{ alignItems: 'center' }}>
              <Image
                source={img}
                style={{ width: s, height: s, opacity: INACTIVE_OPACITY }}
                resizeMode="contain"
              />
            </View>
          </PressFX>
        );
      })}

      {/* 3) Plus */}
      {(() => {
        const s = PLUS.size * PLUS.scale;
        const { left, bottom } = placeInPad(PLUS.x, PLUS.y, s);
        return (
          <PressFX
            style={[styles.absCenter, { left, bottom, width: s, height: s }]}
            pressedTintAlpha={0.15}
            haptic="medium"
            onPress={() => router.navigate("/quickc")}
            hitSlop={14}
          >
            <View style={{ alignItems: 'center' }}>
              <Image
                source={A.plus}
                style={{ width: s, height: s }}
                resizeMode="contain"
              />
            </View>
          </PressFX>
        );
      })()}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: "absolute", left: 0, right: 0, bottom: 0 },
  padImg: { position: "absolute" },
  absCenter: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
});
