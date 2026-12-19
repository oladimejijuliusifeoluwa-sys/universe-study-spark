import { Tabs } from "expo-router/js-tabs";
import { SymbolView } from "expo-symbols";

import { FloatingTabBar } from "@/components/floating-tab-bar";
import { accent, tabAction, tabs } from "@/lib/tabs";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false, tabBarActiveTintColor: accent }}
      tabBar={(props) => <FloatingTabBar {...props} action={tabAction} />}
    >
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ color, size }) => (
              <SymbolView name={{ web: tab.web as never }} tintColor={color} size={size} />
            ),
          }}
        />
      ))}
      <Tabs.Screen name="action" options={{ href: null }} />
    </Tabs>
  );
}
