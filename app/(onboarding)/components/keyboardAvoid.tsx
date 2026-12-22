import { Animated, Keyboard, Platform, TextInput, useAnimatedValue } from 'react-native';
import { useCallback, useEffect, useRef } from 'react';

const KEYBOARD_GAP = 50;

// Shifts a view only by the amount needed to bring the focused input above the keyboard
export default function useKeyboardAvoid() {
  const translateY = useAnimatedValue(0);
  const currentShift = useRef(0);
  const keyboardTop = useRef<number | null>(null);
  const inputBottom = useRef<number | null>(null);

  const applyShift = useCallback(() => {
    const needed =
      keyboardTop.current !== null && inputBottom.current !== null
        ? Math.max(0, inputBottom.current + KEYBOARD_GAP - keyboardTop.current)
        : 0;
    currentShift.current = needed;
    Animated.timing(translateY, {
      toValue: -needed,
      duration: 150,
      useNativeDriver: true,
    }).start();
  }, [translateY]);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSub = Keyboard.addListener(showEvent, (e) => {
      keyboardTop.current = e.endCoordinates.screenY;
      applyShift();
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      keyboardTop.current = null;
      applyShift();
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [applyShift]);

  const handleFocus = () => {
    TextInput.State.currentlyFocusedInput()?.measureInWindow((_x, y, _w, height) => {
      // Add the current shift back to get the input's unshifted position
      inputBottom.current = y + height + currentShift.current;
      applyShift();
    });
  };

  return { translateY, handleFocus };
}
