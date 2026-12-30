import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';

// true while the on-screen keyboard is open. iOS warns before it moves, which
// lets the screen change together with it; Android only warns after.
export function useKeyboardVisible() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const isIos = Platform.OS === 'ios';
    const subscriptions = [
      Keyboard.addListener(isIos ? 'keyboardWillShow' : 'keyboardDidShow', () => setIsVisible(true)),
      Keyboard.addListener(isIos ? 'keyboardWillHide' : 'keyboardDidHide', () => setIsVisible(false)),
    ];
    return () => subscriptions.forEach((subscription) => subscription.remove());
  }, []);

  return isVisible;
}
