import { Tabs } from "expo-router";
import { Text } from "react-native";
import { THEME } from "@/constants/theme";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: THEME.colors.ink,
          borderTopColor: "rgba(255,255,255,0.08)",
          height: 72,
          paddingBottom: 12,
          paddingTop: 10,
        },
        tabBarLabelStyle: {
          fontFamily: THEME.fonts.ui,
          fontSize: 12,
          letterSpacing: 0.4,
        },
        tabBarActiveTintColor: THEME.colors.gold,
        tabBarInactiveTintColor: THEME.colors.cream,
      }}
    >
      <Tabs.Screen
        name="alphabet/index"
        options={{
          title: "Alphabet",
          tabBarIcon: ({ color }) => (
            <Text
              style={{
                color,
                fontFamily: THEME.fonts.arabicBold,
                fontSize: 16,
              }}
            >
              أ ب ت
            </Text>
          ),
        }}
      />
      <Tabs.Screen
        name="names/index"
        options={{
          title: "99 Names",
          tabBarIcon: ({ color }) => (
            <Text
              style={{
                color,
                fontFamily: THEME.fonts.arabicBold,
                fontSize: 16,
              }}
            >
              الله
            </Text>
          ),
        }}
      />
    </Tabs>
  );
}
