import React, { useState } from 'react';
import { Alert, Button, Text, View } from 'react-native';
import {
  Directions,
  GestureDetector,
  GestureHandlerRootView,
  useFlingGesture,
  useLongPressGesture,
  usePanGesture,
  usePinchGesture,
  useRotationGesture,
  useTapGesture,
} from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

const PHOTOS = [
  require('../assets/photo1.png'),
  require('../assets/photo2.png'),
  require('../assets/photo3.png'),
];

const MODES = ['tap', 'longPress', 'pan', 'pinch', 'rotation', 'fling'];

export default function GestureViewerScreen() {
  const [mode, setMode] = useState('tap');
  const [photoIndex, setPhotoIndex] = useState(0);

  // Các biến lưu tọa độ, độ phóng to, góc xoay và độ mờ của ảnh
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const savedX = useSharedValue(0);
  const savedY = useSharedValue(0);
  const scale = useSharedValue(1);
  const angle = useSharedValue(0);
  const opacity = useSharedValue(1);

  // 1. Tap: Chạm 1 lần để đổi sang ảnh khác
  const tap = useTapGesture({
    runOnJS: true,
    onActivate: () => {
      setPhotoIndex(
        (previous) => (previous + 1 + Math.floor(Math.random() * 2)) % PHOTOS.length
      );
    },
  });

  // 2. Long Press: Nhấn giữ 1 giây (1000ms) hiện thông báo Alert
  const longPress = useLongPressGesture({
    minDuration: 1000,
    runOnJS: true,
    onActivate: () => Alert.alert('Long Press', 'Held for one second!'),
  });

  // 3. Pan: Kéo thả di chuyển ảnh
  const pan = usePanGesture({
    onUpdate: (event) => {
      x.value = savedX.value + event.translationX;
      y.value = savedY.value + event.translationY;
    },
    onDeactivate: () => {
      savedX.value = x.value;
      savedY.value = y.value;
    },
  });

  // 4. Pinch: Dùng 2 ngón phóng to / thu nhỏ từ 0.5x đến 3x
  const pinch = usePinchGesture({
    onUpdate: (event) => {
      scale.value = Math.max(0.5, Math.min(3, scale.value * event.scaleChange));
    },
  });

  // 5. Rotation: Dùng 2 ngón xoay ảnh
  const rotation = useRotationGesture({
    onUpdate: (event) => {
      angle.value += event.rotationChange;
    },
  });

  // 6. Fling: Vuốt nhanh sang phải để làm mờ ảnh dần (fade out)
  const fling = useFlingGesture({
    direction: Directions.RIGHT,
    onActivate: () => {
      opacity.value = withTiming(0, { duration: 350 });
    },
  });

  // Chọn cử chỉ đang bật theo nút người dùng bấm
  const gesture =
    mode === 'tap'
      ? tap
      : mode === 'longPress'
        ? longPress
        : mode === 'pan'
          ? pan
          : mode === 'pinch'
            ? pinch
            : mode === 'rotation'
              ? rotation
              : fling;

  // Áp dụng các giá trị chuyển động vào ảnh
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateX: x.value },
      { translateY: y.value },
      { scale: scale.value },
      { rotateZ: `${angle.value}rad` },
    ],
  }));

  // Đưa ảnh về trạng thái ban đầu
  function reset() {
    x.value = 0;
    y.value = 0;
    savedX.value = 0;
    savedY.value = 0;
    scale.value = 1;
    angle.value = 0;
    opacity.value = 1;
    setPhotoIndex(0);
  }

  return (
    <GestureHandlerRootView style={{ flex: 1, padding: 16 }}>
      <Text style={{ fontSize: 20, fontWeight: 'bold' }}>Gesture Image Viewer</Text>
      <Text>Choose a gesture, then interact with the image.</Text>

      {/* Hàng nút chọn chế độ cử chỉ */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginVertical: 10 }}>
        {MODES.map((item) => (
          <View key={item} style={{ marginRight: 6, marginBottom: 6 }}>
            <Button
              title={item === 'longPress' ? 'Long Press' : item.toUpperCase()}
              color={mode === item ? 'blue' : 'gray'}
              onPress={() => {
                reset();
                setMode(item);
              }}
            />
          </View>
        ))}
      </View>

      {/* Khung chứa ảnh nhận diện cử chỉ */}
      <View
        style={{
          flex: 1,
          borderWidth: 1,
          justifyContent: 'center',
          alignItems: 'center',
          marginBottom: 10,
        }}>
        <GestureDetector key={mode} gesture={gesture}>
          <Animated.Image
            source={PHOTOS[photoIndex]}
            resizeMode="cover"
            style={[{ width: 250, height: 225 }, animatedStyle]}
          />
        </GestureDetector>
      </View>

      {/* Dòng hướng dẫn thao tác tương ứng */}
      <Text style={{ marginBottom: 10 }}>
        {mode === 'tap'
          ? 'Tap: show another image.'
          : mode === 'longPress'
            ? 'Hold for 1 second: show an alert.'
            : mode === 'pan'
              ? 'Drag: move the image.'
              : mode === 'pinch'
                ? 'Use two fingers: zoom in/out.'
                : mode === 'rotation'
                  ? 'Use two fingers: rotate the image.'
                  : 'Swipe quickly to the right: fade out.'}
      </Text>

      <Button title="Reset image" onPress={reset} />
    </GestureHandlerRootView>
  );
}