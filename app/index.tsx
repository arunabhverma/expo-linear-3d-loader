import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useFrameCallback,
  useSharedValue,
} from "react-native-reanimated";

const ANIMATION_CONFIG = {
  ROTATION_SPEED: 360 / 2000,
  MAX_ROTATION: 360 * 3 + 50,
  NEAR_END_THRESHOLD: 90,
  RADIUS: 60,
  DIAGONAL_ANGLE: 45,
  LINE_COUNT: 20,
} as const;

interface RadialLinesProps {
  radialLinesStyle: any;
  radius: number;
  lineCount?: number;
}

export default function MainScreen() {
  const outerRingRotation = useSharedValue(0);
  const finishedValue = useSharedValue(0);
  const isAnimating = useSharedValue(false);

  useEffect(() => {
    isAnimating.value = true;
    outerRingRotation.value = 0;
    finishedValue.value = 0;
  }, [isAnimating, outerRingRotation, finishedValue]);

  useFrameCallback((frameInfo) => {
    if (!isAnimating.value) return;

    const totalRotation =
      frameInfo.timeSinceFirstFrame * ANIMATION_CONFIG.ROTATION_SPEED;
    const nearEndThreshold =
      ANIMATION_CONFIG.MAX_ROTATION - ANIMATION_CONFIG.NEAR_END_THRESHOLD;

    if (totalRotation < ANIMATION_CONFIG.MAX_ROTATION) {
      outerRingRotation.value = totalRotation;

      if (totalRotation > nearEndThreshold) {
        finishedValue.value =
          (totalRotation - nearEndThreshold) /
          (ANIMATION_CONFIG.MAX_ROTATION - nearEndThreshold);
      } else {
        finishedValue.value = 0;
      }
    } else {
      outerRingRotation.value = ANIMATION_CONFIG.MAX_ROTATION;
      finishedValue.value = 1;
      isAnimating.value = false;
    }
  });

  const diagAngle = (ANIMATION_CONFIG.DIAGONAL_ANGLE * Math.PI) / 180;

  const outerRingRotationStyle = useAnimatedStyle(() => {
    const theta = (outerRingRotation.value * Math.PI) / 180;
    const z = ANIMATION_CONFIG.RADIUS * Math.sin(theta);
    return {
      transform: [{ rotate: `${outerRingRotation.value}deg` }],
      zIndex: z > 0 ? 0 : 1,
    };
  });

  const innerRingRotationStyle = useAnimatedStyle(() => {
    const theta = (outerRingRotation.value * Math.PI) / 180;
    const x0 = ANIMATION_CONFIG.RADIUS * Math.cos(theta);
    const z = ANIMATION_CONFIG.RADIUS * Math.sin(theta);
    const x = x0 * Math.cos(diagAngle);
    const y = -x0 * Math.sin(diagAngle);
    const scale = interpolate(
      z,
      [-ANIMATION_CONFIG.RADIUS, ANIMATION_CONFIG.RADIUS],
      [0.75, 1.05]
    );
    return {
      transform: [
        { perspective: 600 },
        { translateX: x },
        { translateY: y },
        { scale },
      ],
      zIndex: z > 0 ? 1 : 0,
    };
  });

  const centerCircleStyle = useAnimatedStyle(() => ({
    width: interpolate(finishedValue.value, [0, 1], [20, 0]),
    height: interpolate(finishedValue.value, [0, 1], [20, 0]),
  }));

  const outerRingBorderStyle = useAnimatedStyle(() => ({
    opacity: interpolate(finishedValue.value, [0, 1], [0, 1]),
  }));

  const radialLinesStyle = useAnimatedStyle(() => ({
    opacity: interpolate(finishedValue.value, [0, 1], [1, 0]),
  }));

  const centerDotStyle = useAnimatedStyle(() => ({
    width: interpolate(finishedValue.value, [0, 1], [0, 45]),
    height: interpolate(finishedValue.value, [0, 1], [0, 45]),
    borderRadius: 22.5,
  }));

  const innerRingColorStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      finishedValue.value,
      [0, 1],
      ["#B33725", "#6367CF"]
    ),
  }));

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.outerRing, outerRingRotationStyle]}>
        <Animated.View style={[styles.outerRingBorder, outerRingBorderStyle]} />
        <Animated.View style={[styles.centerDot, centerDotStyle]} />
        <RadialLines
          radialLinesStyle={radialLinesStyle}
          radius={ANIMATION_CONFIG.RADIUS}
        />
      </Animated.View>
      <Animated.View style={[styles.innerRing, innerRingRotationStyle]}>
        <Animated.View style={[styles.middleRing, innerRingColorStyle]}>
          <Animated.View style={[styles.centerCircle, centerCircleStyle]} />
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const RadialLines = ({
  radialLinesStyle,
  radius,
  lineCount = ANIMATION_CONFIG.LINE_COUNT,
}: RadialLinesProps) => {
  return (
    <>
      {new Array(lineCount).fill(0).map((_, index) => {
        const angle = (index / lineCount) * 360;
        return (
          <Animated.View
            key={index}
            style={[
              styles.radialLines,
              radialLinesStyle,
              {
                transform: [
                  { rotate: `${angle}deg` },
                  { translateY: -(radius + 10) / 2 },
                ],
              },
            ]}
          />
        );
      })}
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#1B1B1E",
  },
  outerRing: {
    position: "absolute",
    width: 90,
    height: 90,
    borderRadius: 45,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#1B1B1E",
  },
  outerRingBorder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 8,
    borderStyle: "solid",
    borderColor: "#6C331D",
  },
  radialLines: {
    width: 3,
    height: 8,
    backgroundColor: "#6C331D",
    position: "absolute",
  },
  innerRing: {
    position: "absolute",
    width: 55,
    height: 55,
    borderRadius: 27.5,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#1B1B1E",
  },
  middleRing: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#B33725",
  },
  centerCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#1B1B1E",
  },
  centerDot: {
    width: 0,
    height: 0,
    backgroundColor: "#EF5E39",
    position: "absolute",
    zIndex: 1,
  },
});
