import { Slot } from 'expo-router';

// No tab bar for this game — just render the current screen
export default function TabLayout() {
  return <Slot />;
}
