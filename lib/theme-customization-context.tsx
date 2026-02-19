import React, { createContext, useCallback, useContext, useEffect, useReducer, useRef } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

// ─── State ────────────────────────────────────────────────────────────────────

interface ThemeCustomizationState {
  primaryPaletteId: string;
  backgroundPaletteId: string;
  loading: boolean;
}

const initialState: ThemeCustomizationState = {
  primaryPaletteId: "orange",
  backgroundPaletteId: "light",
  loading: true,
};

// ─── Actions ──────────────────────────────────────────────────────────────────

type Action =
  | { type: "LOAD"; primaryPaletteId: string; backgroundPaletteId: string }
  | { type: "SET_PRIMARY"; paletteId: string }
  | { type: "SET_BACKGROUND"; paletteId: string };

function reducer(state: ThemeCustomizationState, action: Action): ThemeCustomizationState {
  switch (action.type) {
    case "LOAD":
      return {
        ...state,
        primaryPaletteId: action.primaryPaletteId,
        backgroundPaletteId: action.backgroundPaletteId,
        loading: false,
      };
    case "SET_PRIMARY":
      return { ...state, primaryPaletteId: action.paletteId };
    case "SET_BACKGROUND":
      return { ...state, backgroundPaletteId: action.paletteId };
    default:
      return state;
  }
}

// ─── Context ──────────────────────────────────────────────────────────────────

interface ThemeCustomizationContextValue extends ThemeCustomizationState {
  setPrimaryPalette: (paletteId: string) => Promise<void>;
  setBackgroundPalette: (paletteId: string) => Promise<void>;
}

const ThemeCustomizationContext = createContext<ThemeCustomizationContextValue | null>(null);

export function ThemeCustomizationProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const loadedRef = useRef(false);

  // Load preferences from AsyncStorage
  useEffect(() => {
    if (!loadedRef.current) {
      loadedRef.current = true;
      (async () => {
        try {
          const [primaryId, backgroundId] = await Promise.all([
            AsyncStorage.getItem("theme:primaryPaletteId"),
            AsyncStorage.getItem("theme:backgroundPaletteId"),
          ]);
          dispatch({
            type: "LOAD",
            primaryPaletteId: primaryId || "orange",
            backgroundPaletteId: backgroundId || "light",
          });
        } catch (error) {
          console.error("Failed to load theme preferences:", error);
          dispatch({
            type: "LOAD",
            primaryPaletteId: "orange",
            backgroundPaletteId: "light",
          });
        }
      })();
    }
  }, []);

  const setPrimaryPalette = useCallback(async (paletteId: string) => {
    dispatch({ type: "SET_PRIMARY", paletteId });
    try {
      await AsyncStorage.setItem("theme:primaryPaletteId", paletteId);
    } catch (error) {
      console.error("Failed to save primary palette preference:", error);
    }
  }, []);

  const setBackgroundPalette = useCallback(async (paletteId: string) => {
    dispatch({ type: "SET_BACKGROUND", paletteId });
    try {
      await AsyncStorage.setItem("theme:backgroundPaletteId", paletteId);
    } catch (error) {
      console.error("Failed to save background palette preference:", error);
    }
  }, []);

  return (
    <ThemeCustomizationContext.Provider
      value={{
        ...state,
        setPrimaryPalette,
        setBackgroundPalette,
      }}
    >
      {children}
    </ThemeCustomizationContext.Provider>
  );
}

export function useThemeCustomization(): ThemeCustomizationContextValue {
  const ctx = useContext(ThemeCustomizationContext);
  if (!ctx) throw new Error("useThemeCustomization must be used within ThemeCustomizationProvider");
  return ctx;
}
