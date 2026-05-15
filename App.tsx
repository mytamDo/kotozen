import "react-native-gesture-handler";

import { DarkTheme as NavDarkTheme, DefaultTheme as NavDefaultTheme, NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { DataProvider } from "./src/context/DataContext";
import { SettingsProvider } from "./src/context/SettingsContext";
import { HomeScreen } from "./src/screens/HomeScreen";
import { ManageDataScreen } from "./src/screens/ManageDataScreen";
import { ManageGroupsScreen } from "./src/screens/ManageGroupsScreen";
import { TopicDetailScreen } from "./src/screens/TopicDetailScreen";
import { FlashcardScreen } from "./src/screens/FlashcardScreen";
import { QuizScreen } from "./src/screens/QuizScreen";
import { ResultScreen } from "./src/screens/ResultScreen";
import { SettingsScreen } from "./src/screens/SettingsScreen";
import type { RootStackParamList } from "./src/navigation/types";
import { useTheme } from "./src/utils/theme";

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <SafeAreaProvider>
      <SettingsProvider>
        <DataProvider>
          <ThemedNavigation />
        </DataProvider>
      </SettingsProvider>
    </SafeAreaProvider>
  );
}

function ThemedNavigation() {
  const theme = useTheme();

  const navTheme = theme.isDark
    ? {
        ...NavDarkTheme,
        colors: {
          ...NavDarkTheme.colors,
          background: theme.colors.background,
          card: theme.colors.surface,
          text: theme.colors.text,
          border: theme.colors.border,
          primary: theme.colors.primary,
        },
      }
    : {
        ...NavDefaultTheme,
        colors: {
          ...NavDefaultTheme.colors,
          background: theme.colors.background,
          card: theme.colors.surface,
          text: theme.colors.text,
          border: theme.colors.border,
          primary: theme.colors.primary,
        },
      };

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerTitleAlign: "center",
          headerShadowVisible: false,
          headerStyle: { backgroundColor: theme.colors.surface },
          headerTintColor: theme.colors.text,
          contentStyle: { backgroundColor: theme.colors.background },
          animation: "slide_from_right",
          animationDuration: 80,
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: "KotoZen" }} />
        <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: "Cài đặt" }} />
        <Stack.Screen name="ManageData" component={ManageDataScreen} options={{ title: "Quản lý dữ liệu" }} />
        <Stack.Screen name="ManageGroups" component={ManageGroupsScreen} options={{ title: "Quản lý nhóm" }} />
        <Stack.Screen name="TopicDetail" component={TopicDetailScreen} options={{ title: "Chủ đề" }} />
        <Stack.Screen name="Flashcard" component={FlashcardScreen} options={{ title: "Flashcard" }} />
        <Stack.Screen name="Quiz" component={QuizScreen} options={{ title: "Quiz" }} />
        <Stack.Screen name="Result" component={ResultScreen} options={{ title: "Kết quả", gestureEnabled: false }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
