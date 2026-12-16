import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import type { ReactNode } from "react";

type Theme =
  | "light"
  | "dark";

type ThemeContextType = {
  theme: Theme;

  toggleTheme: () => void;
};

const ThemeContext =
  createContext<
    ThemeContextType | undefined
  >(undefined);

export const ThemeProvider = ({
  children,
}: {
  children: ReactNode;
}) => {

  const [theme, setTheme] =
    useState<Theme>(() => {

      const storedTheme =
        localStorage.getItem(
          "theme"
        ) as Theme | null;

      return (
        storedTheme === "light" || storedTheme === "dark"
          ? storedTheme
          : "dark"
      );
    });

  useEffect(() => {

    const html =
      document.documentElement;

    if (theme === "dark") {
      html.classList.add(
        "dark"
      );
    } else {
      html.classList.remove(
        "dark"
      );
    }

    localStorage.setItem(
      "theme",
      theme
    );

  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) =>
      prev === "light"
        ? "dark"
        : "light"
    );
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {

  const context =
    useContext(ThemeContext);

  if (!context) {
    throw new Error(
      "useTheme must be used inside ThemeProvider"
    );
  }

  return context;
};